"""Append new Google Scholar records without replacing curated BibTeX data."""
import argparse
import hashlib
import os
import re
import sys
import tempfile
import time
import unicodedata
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import parse_qs, urlencode, urlsplit
from urllib.request import Request, urlopen

PROFILE = "439H860AAAAJ"
BASE = "https://scholar.google.com/citations"
BIB = Path(__file__).resolve().parent / "_bibliography" / "papers.bib"
PAGE_SIZE = 100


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
    request = Request(BASE + "?" + query, headers={"Accept-Language": "en"})
    # On 403/429, timeouts or other network failures let the job fail; do not retry.
    with urlopen(request, timeout=25) as response:
        if urlsplit(response.geturl()).hostname != "scholar.google.com":
            raise ValueError("Unexpected redirect from Scholar")
        return response.read(5_000_000)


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


def normalize(title):
    title = unicodedata.normalize("NFKD", title.casefold())
    return "".join(c for c in title if c.isalnum())


def bib_text(value):
    # Reject BibTeX delimiters, TeX commands, HTML and Liquid rather than trusting
    # imported markup. Markup-free Unicode text is preserved as entered.
    if re.search(r'[{}<>\\\x00-\x1f\x7f]', value) or len(value) > 2000:
        raise ValueError("Unsafe or malformed publication text")
    return re.sub(r"([&%#$_])", lambda m: "\\" + m[0], value)


def author_list(source):
    names = []
    for part in source.split(","):
        part = part.strip()
        if part in {"...", "…"}:
            names.append("others")
            break
        if re.fullmatch(r"(?:S\.?\s*M?\.?|Shimin) Wang", part, re.I):
            names.append("Wang, Shimin")
            continue
        first, sep, surname = part.partition(" ")
        if sep and re.fullmatch("[A-Z]{1,4}", first):
            first = " ".join(c + "." for c in first)
        names.append(f"{surname}, {first}" if sep else part)
    return " and ".join(names) if "Wang, Shimin" in names else None


def additions(original, rows):
    # Match the repo's multiline BibTeX, including nested capitalization braces.
    titles = re.findall(
        r'(?im)^\s*title\s*=\s*(\{(?:[^{}]|\{[^{}]*\})*\}|"(?:[^"\\]|\\.)*")',
        original,
    )
    keys = {key.lower() for key in re.findall(r"(?m)^\s*@\w+\s*[{(]\s*([^,\s]+),", original)}
    if not titles or len(titles) < len(keys):
        raise ValueError("Missing or unrecognized bibliography, refusing to rewrite it")
    known = {normalize(title) for title in titles}
    result = []
    for row in rows:
        title = row["title"]
        normalized = normalize(title)
        key = "scholar" + hashlib.sha256(row["id"].encode()).hexdigest()[:16]
        if normalized in known or key in keys:
            continue
        authors = author_list(row["authors"])
        year = row.get("year", "")
        venue = row.get("venue", "")
        if (not authors or not venue or not re.fullmatch(r"(?:19|20)\d\d", year)
                or not normalized or title.endswith(("…", "..."))):
            print(f"Skipped {row['id']}: check authors, title, venue or year", file=sys.stderr)
            continue
        # Avoid duplicated year and incomplete abbreviations from truncated venues.
        venue = re.sub(r",?\s+" + year + r"$", "", venue)
        venue = re.sub(r"\s*\([^()]*…$", "", venue)
        conference = re.search(r"\b(conference|symposium|proceedings|workshop)\b", venue, re.I)
        kind, field = ("inproceedings", "booktitle") if conference else ("article", "journal")
        url = f"{BASE}?view_op=view_citation&user={PROFILE}&citation_for_view={row['id']}"
        result.append(
            f"@{kind}{{{key},\n"
            f"  title={{{bib_text(title)}}},\n"
            f"  author={{{bib_text(authors)}}},\n"
            f"  {field}={{{bib_text(venue)}}},\n"
            f"  year={{{year}}},\n"
            f"  url={{{url}}}\n}}"
        )
        known.add(normalized)
        keys.add(key)
    return result


def sync(bib, snapshot=None, dry_run=False):
    original = bib.read_bytes()
    rows = collect(snapshot)
    entries = additions(original.decode("utf-8"), rows)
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
    print(f"Read {len(rows)} Scholar records, {len(entries)} new" + (" (dry run)" if dry_run else ""))
    return len(entries)


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--html", type=Path, help="Use one complete local Scholar profile snapshot")
    cli.add_argument("--bib", type=Path, default=BIB, help="Existing bibliography")
    cli.add_argument("--dry-run", action="store_true", help="Check without writing")
    args = cli.parse_args()
    try:
        sync(args.bib, args.html, args.dry_run)
    except (OSError, ValueError) as error:
        cli.exit(1, f"Scholar sync aborted: {error}\n")
