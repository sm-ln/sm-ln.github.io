"""Append new publications from Google Scholar, ORCID, and OpenAlex without overwriting curated BibTeX."""
import argparse
import difflib
import hashlib
import html
import json
import os
import re
import sys
import tempfile
import time
import unicodedata
from html.parser import HTMLParser
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import quote, parse_qs, urlencode, urlsplit
from urllib.request import Request, urlopen

PROFILE = "439H860AAAAJ"
ORCID = "0000-0002-3713-8738"
CONTACT_EMAIL = "smwang@ln.edu.hk"
FALLBACK_MIN_YEAR = 2025
BASE = "https://scholar.google.com/citations"
SERPAPI_URL = "https://serpapi.com/search.json"
ORCID_API = "https://pub.orcid.org/v3.0"
OPENALEX_API = "https://api.openalex.org"
CROSSREF_API = "https://api.crossref.org/works"
BIB = Path(__file__).resolve().parent / "_bibliography" / "papers.bib"
PAGE_SIZE = 100

BROWSER_HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
    ),
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
}
API_HEADERS = {
    "User-Agent": f"shimin.ca-pub-sync/2.0 (mailto:{CONTACT_EMAIL})",
    "Accept": "application/json",
}

KNOWN_AFFILIATIONS = (
    "lingnan",
    "queen's university",
    "queens university",
    "massachusetts institute of technology",
    "harbin engineering",
    "chinese university of hong kong",
    "southern university of science",
    "university of alberta",
)

EXCLUDED_BIB_KEYS = {"shimin2016analysis", "yuqiang2020optimization"}

COMMON_SURNAMES = {
    "wang", "li", "zhang", "liu", "chen", "yang", "huang", "zhao", "wu",
    "zhou", "xu", "sun", "ma", "zhu", "hu", "guo", "he", "lin", "luo",
    "gao", "liang", "zheng", "xie", "song", "tang", "han", "cao", "yu",
}

ALLOWED_OPENALEX_TYPES = {
    "article",
    "preprint",
    "proceedings-article",
    "book-chapter",
    "dissertation",
    "review",
}

CONFERENCE_RE = re.compile(
    r"\b(conference|symposium|proceedings|workshop|congress|ecc|cdc|acc|icra|iros|icca|ifac)\b",
    re.I,
)


def citation_id(href):
    # Never import an arbitrary URL from the response. Rebuild it from a checked ID.
    query = parse_qs(urlsplit(href).query)
    cid = query.get("citation_for_view", [""])[0]
    if (query.get("user") != [PROFILE] or query.get("view_op") != ["view_citation"]
            or not re.fullmatch(PROFILE + r":[a-zA-Z0-9_-]{4,80}", cid)):
        raise ValueError("Unexpected profile or invalid publication link")
    return cid


class ProfileParser(HTMLParser):
    """Extract only the profile name, title links, author/venue lines and years."""

    def __init__(self):
        super().__init__()
        self.rows = []
        self.name = ""
        self.more = None
        self.row = self.field = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        classes = (attrs.get("class") or "").split()
        element = attrs.get("id")
        if element == "gsc_prf_in":
            self.field = "name"
        elif element == "gsc_bpf_more":
            self.more = "disabled" not in attrs
        elif tag == "tr" and "gsc_a_tr" in classes:
            self.row = {}
        elif self.row is not None:
            if tag == "a" and "gsc_a_at" in classes:
                self.row["id"] = citation_id(attrs.get("href") or "")
                self.field = "title"
            elif tag == "div" and "gs_gray" in classes:
                self.field = "venue" if "authors" in self.row else "authors"
            elif tag == "td" and "gsc_a_y" in classes:
                self.field = "year"
            elif tag == "span" and "gs_oph" in classes:
                self.field = None  # Scholar appends a second copy of the year.

    def handle_data(self, data):
        if self.field == "name":
            self.name += data
        elif self.field and self.row is not None:
            self.row[self.field] = self.row.get(self.field, "") + data

    def handle_endtag(self, tag):
        if tag in ("a", "div", "td", "tr"):
            self.field = None
        if tag == "tr" and self.row is not None:
            row = {key: " ".join(val.split()) for key, val in self.row.items()}
            if not all(row.get(k) for k in ("title", "authors", "id")):
                raise ValueError("Incomplete publication row")
            self.rows.append(row)
            self.row = None


def parse_page(raw):
    charset = re.search(br'charset=["\x27]?([\w-]+)', raw[:4096], re.I)
    encoding = charset[1].decode("ascii").lower() if charset else "utf-8"
    if encoding not in ("utf-8", "iso-8859-1", "windows-1252", "us-ascii"):
        raise ValueError("Unexpected response encoding")
    text = raw.decode(encoding)
    if re.search(r"unusual traffic|g-recaptcha|/sorry/index|id=[\"']captcha[\"']", text, re.I):
        raise ValueError("Scholar challenge or rate limit, stopping without changes")
    parser = ProfileParser()
    parser.feed(text)
    parser.close()
    if (" ".join(parser.name.split()) != "Shimin Wang" or not parser.rows
            or parser.row is not None or parser.more is None):
        raise ValueError("Wrong profile, empty page, or unrecognized Scholar layout")
    return parser.rows, parser.more


def download(offset):
    query = urlencode(dict(user=PROFILE, hl="en", cstart=offset, pagesize=PAGE_SIZE))
    request = Request(BASE + "?" + query, headers=BROWSER_HEADERS)
    # On 403/429, timeouts or other network failures let caller handle fallback.
    with urlopen(request, timeout=25) as response:
        if urlsplit(response.geturl()).hostname != "scholar.google.com":
            raise ValueError("Unexpected redirect from Scholar")
        return response.read(5_000_000)


def fetch_json(url, timeout=25, extra_headers=None):
    headers = dict(API_HEADERS)
    if extra_headers:
        headers.update(extra_headers)
    request = Request(url, headers=headers)
    with urlopen(request, timeout=timeout) as response:
        return json.loads(response.read(8_000_000).decode("utf-8"))


def collect(snapshot=None):
    rows, seen = [], set()
    for _ in range(30):
        raw = snapshot.read_bytes() if snapshot is not None else download(len(rows))
        page, more = parse_page(raw)
        ids = {row["id"] for row in page}
        if ids & seen or len(ids) != len(page):
            raise ValueError("Repeated Scholar page or citation ID")
        seen.update(ids)
        rows.extend(page)
        if not more:
            return rows
        if snapshot is not None:
            raise ValueError("Partial snapshot: use a page containing the full profile")
        time.sleep(3)
    raise ValueError("Unexpectedly long profile, aborting sync")


def collect_serpapi(api_key):
    """Fetch exact Google Scholar profile via SerpApi (when SERPAPI_KEY is configured)."""
    rows, seen = [], set()
    start = 0
    for _ in range(20):
        query = urlencode(dict(
            engine="google_scholar_author",
            author_id=PROFILE,
            hl="en",
            num=PAGE_SIZE,
            start=start,
            api_key=api_key,
        ))
        payload = fetch_json(f"{SERPAPI_URL}?{query}")
        if payload.get("error"):
            raise ValueError(f"SerpApi error: {payload['error']}")
        author_name = " ".join((payload.get("author", {}).get("name") or "").split())
        if author_name and author_name != "Shimin Wang":
            raise ValueError(f"Unexpected SerpApi author profile: {author_name}")
        articles = payload.get("articles") or []
        if not articles and start == 0:
            raise ValueError("SerpApi returned no articles")
        for item in articles:
            cid = str(item.get("citation_id") or "").strip()
            title = " ".join(str(item.get("title") or "").split())
            authors = " ".join(str(item.get("authors") or "").split())
            venue = " ".join(str(item.get("publication") or "").split())
            year = str(item.get("year") or "").strip()
            if not cid or cid in seen or not title or not authors:
                continue
            if not re.fullmatch(PROFILE + r":[a-zA-Z0-9_-]{4,80}", cid):
                continue
            seen.add(cid)
            rows.append({
                "id": cid,
                "title": title,
                "authors": authors,
                "venue": venue,
                "year": year,
                "source": "serpapi",
            })
        if not payload.get("serpapi_pagination", {}).get("next") or len(articles) < PAGE_SIZE:
            return rows
        start += len(articles)
        time.sleep(1)
    return rows


def normalize(title):
    title = unicodedata.normalize("NFKD", title.casefold())
    title = re.sub(r"\buncrewed\b", "unmanned", title)
    return "".join(c for c in title if c.isalnum())


def is_near_duplicate(normalized, known_titles):
    if normalized in known_titles:
        return True
    if len(normalized) < 20:
        return False
    for existing in known_titles:
        if abs(len(existing) - len(normalized)) <= max(12, int(len(normalized) * 0.15)):
            if difflib.SequenceMatcher(None, normalized, existing).ratio() >= 0.90:
                return True
    return False


def bib_doi(value):
    doi = normalize_doi(value)
    if not doi or re.search(r'[{}<>\\\s\x00-\x1f\x7f]', doi) or len(doi) > 200:
        raise ValueError("Unsafe or malformed DOI")
    return doi


def normalize_doi(doi):
    if not doi:
        return ""
    doi = str(doi).strip()
    doi = re.sub(r"^https?://(?:dx\.)?doi\.org/", "", doi, flags=re.I)
    return doi.strip().lower()


def clean_api_text(value):
    """Strip benign inline formatting tags from JSON API metadata before strict validation."""
    if not value:
        return ""
    text = html.unescape(str(value))
    text = re.sub(r"</?(?:i|em|b|strong|sub|sup|scp|inf)\b[^>]*>", "", text, flags=re.I)
    return " ".join(text.split())


def bib_text(value):
    # Reject BibTeX delimiters, TeX commands, HTML and Liquid rather than trusting
    # imported markup. Markup-free Unicode text is preserved as entered.
    if re.search(r'[{}<>\\\x00-\x1f\x7f]', value) or len(value) > 2000:
        raise ValueError("Unsafe or malformed publication text")
    return re.sub(r"([&%#$_])", lambda m: "\\" + m[0], value)


def format_person(name):
    """Normalize a single author name into BibTeX 'Surname, Given' form."""
    part = " ".join(name.strip().split())
    if part in {"...", "…"}:
        return "others"
    if re.fullmatch(r"(?:S\.?\s*M?\.?|Shimin) Wang", part, re.I) or re.fullmatch(
        r"Wang,\s*(?:S\.?\s*M?\.?|Shimin)", part, re.I
    ):
        return "Wang, Shimin"
    if "," in part:
        return part
    tokens = part.split()
    if len(tokens) == 1:
        return part
    if len(tokens) == 2 and re.fullmatch(r"[A-Z]{1,4}", tokens[0]):
        first = " ".join(c + "." for c in tokens[0])
        return f"{tokens[1]}, {first}"
    surname = tokens[-1]
    given = " ".join(tokens[:-1])
    return f"{surname}, {given}"


def author_list(source, allow_truncated=True):
    """Convert Scholar comma-separated author string to BibTeX 'and'-separated form."""
    names = []
    truncated = False
    for part in source.split(","):
        part = part.strip()
        if not part:
            continue
        if part in {"...", "…"}:
            names.append("others")
            truncated = True
            break
        names.append(format_person(part))
    if "Wang, Shimin" in names:
        return " and ".join(names)
    # On verified profile pages (439H860AAAAJ), 5th+ authors are collapsed into '...'.
    if allow_truncated and truncated and names:
        return " and ".join(names)
    return None


def extract_known(original):
    """Parse existing BibTeX titles, DOIs, keys, and collaborator surnames."""
    titles = re.findall(
        r'(?im)^\s*title\s*=\s*(\{(?:[^{}]|\{[^{}]*\})*\}|"(?:[^"\\]|\\.)*")',
        original,
    )
    keys = {key.lower() for key in re.findall(r"(?m)^\s*@\w+\s*[{(]\s*([^,\s]+),", original)}
    if not titles or len(titles) < len(keys):
        raise ValueError("Missing or unrecognized bibliography, refusing to rewrite it")
    known_titles = {normalize(title) for title in titles}
    raw_dois = re.findall(r'(?im)^\s*doi\s*=\s*[\{\"]([^\}\"]+)', original)
    known_dois = {normalize_doi(d) for d in raw_dois if normalize_doi(d)}

    # Collect distinctive co-author surnames from curated entries (excluding homonym entries).
    collaborators = set()
    for block in re.split(r"(?m)(?=^@\w+\s*[{(])", original):
        km = re.match(r"^\s*@\w+\s*[{(]\s*([^,\s]+),", block)
        if not km or km.group(1).lower() in EXCLUDED_BIB_KEYS:
            continue
        am = re.search(r'(?im)^\s*author\s*=\s*(\{(?:[^{}]|\{[^{}]*\})*\}|"(?:[^"\\]|\\.)*")', block)
        if not am:
            continue
        inner = am.group(1).strip()[1:-1]
        for person in re.split(r"\s+and\s+", inner):
            person = person.strip()
            if not person or person.lower() == "others":
                continue
            surname = person.split(",", 1)[0].strip() if "," in person else person.split()[-1]
            norm = normalize(surname)
            if len(norm) >= 4 and norm not in COMMON_SURNAMES:
                collaborators.add(norm)
    return known_titles, known_dois, keys, collaborators


def enrich_from_crossref(doi):
    """Look up complete author list and bibliographic fields by DOI via Crossref."""
    try:
        data = fetch_json(f"{CROSSREF_API}/{quote(doi, safe='')}", timeout=20)
    except (OSError, ValueError):
        return {}
    msg = data.get("message") or {}
    authors = []
    for a in msg.get("author") or []:
        family = clean_api_text(a.get("family"))
        given = clean_api_text(a.get("given"))
        if family and given:
            authors.append(format_person(f"{given} {family}"))
        elif family:
            authors.append(family)
    venue = clean_api_text((msg.get("container-title") or [""])[0])
    pages = clean_api_text(msg.get("page") or "")
    if pages and "-" in pages and "--" not in pages:
        pages = re.sub(r"\s*[-–—]\s*", "--", pages)
    return {
        "authors_bib": " and ".join(authors) if authors else "",
        "venue": venue,
        "volume": clean_api_text(msg.get("volume") or ""),
        "number": clean_api_text(msg.get("issue") or ""),
        "pages": pages,
        "type": str(msg.get("type") or "").lower(),
    }


def collect_orcid(known_titles, known_dois):
    """Fetch author-verified works from ORCID Public API v3.0."""
    payload = fetch_json(f"{ORCID_API}/{ORCID}/works")
    rows = []
    for group in payload.get("group") or []:
        summaries = group.get("work-summary") or []
        if not summaries:
            continue
        s = summaries[0]
        title = clean_api_text(((s.get("title") or {}).get("title") or {}).get("value"))
        if not title:
            continue
        year = str((((s.get("publication-date") or {}).get("year") or {}).get("value")) or "").strip()
        if not re.fullmatch(r"(?:19|20)\d\d", year) or int(year) < FALLBACK_MIN_YEAR:
            continue
        venue = clean_api_text((s.get("journal-title") or {}).get("value"))
        work_type = str(s.get("type") or "").lower()
        doi = ""
        arxiv_id = ""
        for ext in (s.get("external-ids") or {}).get("external-id") or []:
            etype = str(ext.get("external-id-type") or "").lower()
            eval_str = str(ext.get("external-id-value") or "").strip()
            if etype == "doi" and not doi:
                doi = normalize_doi(eval_str)
            elif etype == "arxiv" and not arxiv_id:
                arxiv_id = eval_str.removeprefix("arXiv:").strip()
        if not venue and arxiv_id:
            venue = f"arXiv preprint arXiv:{arxiv_id}"
        if not venue and doi.startswith("10.48550/arxiv."):
            venue = f"arXiv preprint arXiv:{doi.split('arxiv.', 1)[1]}"

        # Skip already-known entries before doing per-item Crossref/ORCID detail lookups.
        if is_near_duplicate(normalize(title), known_titles) or (doi and doi in known_dois):
            continue

        authors_bib = ""
        volume = number = pages = ""
        if doi:
            meta = enrich_from_crossref(doi)
            authors_bib = meta.get("authors_bib", "")
            venue = venue or meta.get("venue", "")
            volume = meta.get("volume", "")
            number = meta.get("number", "")
            pages = meta.get("pages", "")
            if not work_type:
                work_type = meta.get("type", "")

        if not authors_bib and s.get("put-code"):
            try:
                detail = fetch_json(f"{ORCID_API}/{ORCID}/work/{s['put-code']}", timeout=20)
                contribs = (detail.get("contributors") or {}).get("contributor") or []
                names = []
                for c in contribs:
                    cname = clean_api_text((c.get("credit-name") or {}).get("value"))
                    if cname:
                        names.append(format_person(cname))
                if names:
                    authors_bib = " and ".join(names)
            except (OSError, ValueError):
                pass

        if not authors_bib:
            continue
        url = clean_api_text((s.get("url") or {}).get("value"))
        rows.append({
            "id": f"orcid:{s.get('put-code') or doi or normalize(title)[:24]}",
            "title": title,
            "authors_bib": authors_bib,
            "venue": venue,
            "year": year,
            "doi": doi,
            "volume": volume,
            "number": number,
            "pages": pages,
            "url": "" if doi else url,
            "is_conference": ("conference" in work_type or "proceedings" in work_type),
            "source": "orcid",
        })
    return rows


def collect_openalex(known_titles, known_dois, collaborators):
    """Fetch works linked to ORCID via OpenAlex with strict author verification."""
    author_url = f"{OPENALEX_API}/authors/https://orcid.org/{ORCID}?mailto={quote(CONTACT_EMAIL)}"
    author = fetch_json(author_url)
    author_id = str(author.get("id") or "").rsplit("/", 1)[-1]
    if not author_id.startswith("A"):
        raise ValueError("Could not resolve OpenAlex author ID from ORCID")

    works_url = (
        f"{OPENALEX_API}/works?"
        + urlencode({
            "filter": f"authorships.author.id:{author_id}",
            "per-page": "200",
            "sort": "publication_year:desc",
            "mailto": CONTACT_EMAIL,
        })
    )
    payload = fetch_json(works_url)
    rows = []
    for w in payload.get("results") or []:
        if w.get("is_retracted") or w.get("is_paratext"):
            continue
        wtype = str(w.get("type") or "").lower()
        if wtype and wtype not in ALLOWED_OPENALEX_TYPES:
            continue
        title = clean_api_text(w.get("display_name") or w.get("title"))
        year = str(w.get("publication_year") or "").strip()
        doi = normalize_doi(w.get("doi"))
        if not title or not re.fullmatch(r"(?:19|20)\d\d", year) or int(year) < FALLBACK_MIN_YEAR:
            continue
        if is_near_duplicate(normalize(title), known_titles) or (doi and doi in known_dois):
            continue

        authorships = w.get("authorships") or []
        names = []
        orcid_match = False
        affil_match = False
        coauthor_match = False
        for a in authorships:
            info = a.get("author") or {}
            aname = clean_api_text(info.get("display_name"))
            if not aname:
                continue
            formatted = format_person(aname)
            names.append(formatted)
            a_orcid = str(info.get("orcid") or "")
            if a_orcid.endswith(ORCID):
                orcid_match = True
            if formatted == "Wang, Shimin":
                inst_texts = [
                    clean_api_text(inst.get("display_name")).lower()
                    for inst in (a.get("institutions") or [])
                ]
                inst_texts.extend(
                    clean_api_text(raw).lower()
                    for raw in (a.get("raw_affiliation_strings") or [])
                )
                joined = " ".join(inst_texts)
                if any(k in joined for k in KNOWN_AFFILIATIONS):
                    affil_match = True
            else:
                surname = formatted.split(",", 1)[0].strip() if "," in formatted else formatted.split()[-1]
                if normalize(surname) in collaborators:
                    coauthor_match = True

        # Strict disambiguation: never import papers from homonymous authors.
        if "Wang, Shimin" not in names:
            continue
        if not (orcid_match and (affil_match or coauthor_match)):
            continue

        source_obj = (w.get("primary_location") or {}).get("source") or {}
        venue = clean_api_text(source_obj.get("display_name"))
        if doi.startswith("10.48550/arxiv."):
            venue = f"arXiv preprint arXiv:{doi.split('arxiv.', 1)[1]}"
        elif venue.lower() == "arxiv" and w.get("ids", {}).get("arxiv"):
            arxiv_id = str(w["ids"]["arxiv"]).rsplit("/", 1)[-1]
            venue = f"arXiv preprint arXiv:{arxiv_id}"
        if not venue:
            continue

        biblio = w.get("biblio") or {}
        first_p = clean_api_text(biblio.get("first_page") or "")
        last_p = clean_api_text(biblio.get("last_page") or "")
        pages = f"{first_p}--{last_p}" if (first_p and last_p and first_p != last_p) else first_p
        oid = str(w.get("id") or "").rsplit("/", 1)[-1]
        landing = clean_api_text((w.get("primary_location") or {}).get("landing_page_url"))
        rows.append({
            "id": f"openalex:{oid}",
            "title": title,
            "authors_bib": " and ".join(names),
            "venue": venue,
            "year": year,
            "doi": doi,
            "volume": clean_api_text(biblio.get("volume") or ""),
            "number": clean_api_text(biblio.get("issue") or ""),
            "pages": pages,
            "url": "" if doi else landing,
            "is_conference": (wtype == "proceedings-article"),
            "source": "openalex",
        })
    return rows


def additions(original, rows):
    known_titles, known_dois, keys, _ = extract_known(original)
    result = []
    for row in rows:
        title = row["title"]
        normalized = normalize(title)
        doi = normalize_doi(row.get("doi"))
        key = "scholar" + hashlib.sha256(row["id"].encode()).hexdigest()[:16]
        if is_near_duplicate(normalized, known_titles) or key in keys or (doi and doi in known_dois):
            continue
        authors = row.get("authors_bib") or author_list(row.get("authors", ""))
        year = str(row.get("year") or "").strip()
        venue = str(row.get("venue") or "").strip()
        if (not authors or not venue or not re.fullmatch(r"(?:19|20)\d\d", year)
                or not normalized or title.endswith(("…", "..."))):
            print(f"Skipped {row['id']}: check authors, title, venue or year", file=sys.stderr)
            continue
        # Avoid duplicated year and incomplete abbreviations from truncated venues.
        venue = re.sub(r",?\s+" + year + r"$", "", venue)
        venue = re.sub(r"\s*\([^()]*…$", "", venue)
        conference = bool(row.get("is_conference")) or bool(CONFERENCE_RE.search(venue))
        kind, field = ("inproceedings", "booktitle") if conference else ("article", "journal")
        try:
            lines = [
                f"@{kind}{{{key},",
                f"  title={{{bib_text(title)}}},",
                f"  author={{{bib_text(authors)}}},",
                f"  {field}={{{bib_text(venue)}}},",
            ]
            if row.get("volume"):
                lines.append(f"  volume={{{bib_text(row['volume'])}}},")
            if row.get("number"):
                lines.append(f"  number={{{bib_text(row['number'])}}},")
            if row.get("pages"):
                lines.append(f"  pages={{{bib_text(row['pages'])}}},")
            lines.append(f"  year={{{year}}},")
            if doi:
                lines.append(f"  doi={{{bib_doi(doi)}}}")
            else:
                url = row.get("url") or f"{BASE}?view_op=view_citation&user={PROFILE}&citation_for_view={row['id']}"
                lines.append(f"  url={{{url}}}")
            lines[-1] = lines[-1].rstrip(",")
            lines.append("}")
        except ValueError:
            if row.get("source") in ("orcid", "openalex"):
                print(f"Skipped {row['id']}: unsupported characters in API metadata", file=sys.stderr)
                continue
            raise
        result.append("\n".join(lines))
        known_titles.add(normalized)
        keys.add(key)
        if doi:
            known_dois.add(doi)
    return result


def collect_all_sources(original_text, snapshot=None, serpapi_key=None, enable_fallback=True):
    """Collect publications via snapshot, SerpApi, direct Scholar, or ORCID+OpenAlex fallback."""
    if snapshot is not None:
        return collect(snapshot), ["scholar-html-snapshot"]

    errors = []
    if serpapi_key:
        try:
            rows = collect_serpapi(serpapi_key)
            return rows, ["serpapi-google-scholar"]
        except (OSError, ValueError) as exc:
            errors.append(f"SerpApi failed: {exc}")
            print(f"Warning: {errors[-1]}", file=sys.stderr)

    try:
        rows = collect(None)
        return rows, ["google-scholar-direct"]
    except (OSError, ValueError) as exc:
        if not enable_fallback:
            raise
        errors.append(f"Direct Google Scholar unavailable: {exc}")
        print(f"Notice: {errors[-1]}; falling back to ORCID + OpenAlex.", file=sys.stderr)

    known_titles, known_dois, _, collaborators = extract_known(original_text)
    fallback_rows = []
    sources_used = []
    for label, fn in (
        ("orcid", lambda: collect_orcid(known_titles, known_dois)),
        ("openalex", lambda: collect_openalex(known_titles, known_dois, collaborators)),
    ):
        try:
            fetched = fn()
            fallback_rows.extend(fetched)
            sources_used.append(label)
        except (OSError, ValueError) as exc:
            errors.append(f"{label} failed: {exc}")
            print(f"Warning: {errors[-1]}", file=sys.stderr)

    if not sources_used:
        raise ValueError("All publication sources failed: " + "; ".join(errors))
    return fallback_rows, sources_used


def sync(bib, snapshot=None, dry_run=False, serpapi_key=None, enable_fallback=True, summary_file=None):
    original = bib.read_bytes()
    original_text = original.decode("utf-8")
    # Preserve existing strict validation behavior when local snapshot is passed.
    rows, sources = collect_all_sources(
        original_text,
        snapshot=snapshot,
        serpapi_key=serpapi_key,
        enable_fallback=(enable_fallback and snapshot is None),
    )
    entries = additions(original_text, rows)
    if entries and not dry_run:
        # Complete every validation before atomically replacing the file.
        with tempfile.NamedTemporaryFile(dir=bib.parent, delete=False) as f:
            tmp = Path(f.name)
        try:
            tmp.write_bytes(original + b"\n" + ("\n\n".join(entries) + "\n").encode("utf-8"))
            tmp.chmod(bib.stat().st_mode & 0o777)
            if bib.read_bytes() != original:
                raise ValueError("Bibliography edited during sync")
            os.replace(tmp, bib)
        finally:
            tmp.unlink(missing_ok=True)
    msg = (
        f"Sources: {', '.join(sources)} | "
        f"Checked {len(rows)} records, {len(entries)} new"
        + (" (dry run)" if dry_run else "")
    )
    print(msg)
    if summary_file:
        with open(summary_file, "a", encoding="utf-8") as sf:
            sf.write(f"### Publication Sync\n- {msg}\n")
    return len(entries)


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--html", type=Path, help="Use one complete local Scholar profile snapshot")
    cli.add_argument("--bib", type=Path, default=BIB, help="Existing bibliography")
    cli.add_argument("--dry-run", action="store_true", help="Check without writing")
    cli.add_argument("--no-fallback", action="store_true", help="Disable ORCID/OpenAlex fallback")
    cli.add_argument("--summary-file", type=Path, help="Append markdown summary to this file")
    args = cli.parse_args()
    try:
        sync(
            args.bib,
            snapshot=args.html,
            dry_run=args.dry_run,
            serpapi_key=os.environ.get("SERPAPI_KEY", "").strip() or None,
            enable_fallback=not args.no_fallback,
            summary_file=args.summary_file,
        )
    except (OSError, ValueError) as error:
        cli.exit(1, f"Scholar sync aborted: {error}\n")
