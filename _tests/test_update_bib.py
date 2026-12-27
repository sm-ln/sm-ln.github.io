"""Offline regression tests. Run with python3 -m unittest discover -s _tests."""
import tempfile
import unittest
from pathlib import Path
from unittest.mock import call, patch
from urllib.error import HTTPError

import update_bib as sync


def page(title="Feedback and control", cid="kNdYIx-mwKoC", more=False,
         authors="X Lü, S Wang, RD Braatz", venue="Systems &amp; Control Letters"):
    profile = sync.PROFILE
    return f"""
    <meta http-equiv="Content-Type" content="text/html;charset=ISO-8859-1">
    <div id="gsc_prf_in">Shimin Wang</div>
    <table><tr class="gsc_a_tr"><td class="gsc_a_t">
    <a href="/citations?view_op=view_citation&amp;hl=en&amp;user={profile}&amp;citation_for_view={profile}:{cid}" class="gsc_a_at">{title}</a>
    <div class="gs_gray">{authors}</div>
    <div class="gs_gray">{venue}<span class="gs_oph">, 2026</span></div>
    </td><td class="gsc_a_y"><span class="gsc_a_h">2026</span></td></tr></table>
    <button id="gsc_bpf_more" {'' if more else 'disabled'}>Show more</button>
    """.encode("iso-8859-1")


class SyncTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.bib = Path(temp.name) / "papers.bib"
        self.initial = (b"% edited by hand\r\n@article{curated,\r\n"
                        b"  title = {Sensor-based {AI}: New Results},\r\n"
                        b"  author = {Guay, Martin and Wang, Shimin},\r\n"
                        b"  doi={10.1000/a},\r\n  selected={true}\r\n}\r\n")
        self.bib.write_bytes(self.initial)
        self.snapshot = Path(temp.name) / "profile.html"

    def test_local_idempotence_and_preserved_metadata(self):
        self.snapshot.write_bytes(page())
        self.assertEqual(sync.sync(self.bib, self.snapshot, dry_run=True), 1)
        self.assertEqual(self.bib.read_bytes(), self.initial)
        self.assertEqual(sync.sync(self.bib, self.snapshot), 1)
        result = self.bib.read_bytes()
        self.assertTrue(result.startswith(self.initial))
        self.assertIn("Lü, X. and Wang, Shimin and Braatz, R. D.", result.decode())
        self.assertIn(r"journal={Systems \& Control Letters}", result.decode())
        self.assertIn(b"citation_for_view=439H860AAAAJ:kNdYIx-mwKoC", result)
        self.assertEqual(sync.sync(self.bib, self.snapshot), 0)
        self.snapshot.write_bytes(page(title="New title, same ID"))
        self.assertEqual(sync.sync(self.bib, self.snapshot), 0)
        self.assertEqual(self.bib.read_bytes(), result)

    def test_known_title_or_different_authors(self):
        for raw in (page(title="Sensor&#8211;based AI new RESULTS"),
                    page(authors="T Harry, M Guay")):
            self.snapshot.write_bytes(raw)
            self.assertEqual(sync.sync(self.bib, self.snapshot), 0)
            self.assertEqual(self.bib.read_bytes(), self.initial)

    def test_truncated_author_list_on_verified_profile_is_imported(self):
        # 5th+ author papers appear truncated with '...' on Google Scholar profile rows.
        self.snapshot.write_bytes(
            page(title="Multi-author Battery Study", cid="multi1234",
                 authors="Y Che, Y Zheng, J Rhyu, J Guo, ...")
        )
        self.assertEqual(sync.sync(self.bib, self.snapshot), 1)
        text = self.bib.read_text()
        self.assertIn("Multi-author Battery Study", text)
        self.assertIn("and others", text)

    @patch("update_bib.time.sleep")
    @patch("update_bib.download")
    def test_pagination_and_deduplication(self, download, sleep):
        download.side_effect = [page(more=True), page("Feedback AND control.", "more", True),
                                page("Another", "last", venue="Conference on Control, 2026")]
        self.assertEqual(sync.sync(self.bib, enable_fallback=False), 2)
        self.assertEqual(download.call_args_list, [call(0), call(1), call(2)])
        self.assertEqual(sleep.call_count, 2)
        self.assertIn("booktitle={Conference on Control}", self.bib.read_text())

    @patch("update_bib.time.sleep")
    @patch("update_bib.download")
    def test_rate_limiting_and_repeated_pages_never_partially_apply(self, download, sleep):
        for response in (HTTPError("url", 429, "Slow down", {}, None), page(), b"captcha"):
            download.side_effect = [page(more=True), response]
            with self.assertRaises((ValueError, HTTPError)):
                sync.sync(self.bib, enable_fallback=False)
            self.assertEqual(self.bib.read_bytes(), self.initial)

    @patch("update_bib.collect_openalex")
    @patch("update_bib.collect_orcid")
    @patch("update_bib.download")
    def test_scholar_captcha_falls_back_to_orcid_and_openalex(self, download, mock_orcid, mock_oa):
        download.side_effect = HTTPError("url", 429, "Too Many Requests", {}, None)
        mock_orcid.return_value = [{
            "id": "orcid:12345",
            "title": "Wave-Glider Gray-Box Dynamics",
            "authors_bib": "Wang, Hui and Wang, Shimin and Guay, Martin",
            "venue": "International Journal of Robotics Research",
            "year": "2026",
            "doi": "10.1177/0278364926000001",
            "volume": "45",
            "number": "3",
            "pages": "101--125",
            "is_conference": False,
            "source": "orcid",
        }]
        mock_oa.return_value = [
            # Duplicate DOI should be deduplicated automatically
            {
                "id": "openalex:W999",
                "title": "Wave Glider Gray Box Dynamics (dup)",
                "authors_bib": "Wang, Hui and Wang, Shimin",
                "venue": "IJRR",
                "year": "2026",
                "doi": "10.1177/0278364926000001",
                "is_conference": False,
                "source": "openalex",
            },
            # Distinct paper from OpenAlex
            {
                "id": "openalex:W1000",
                "title": "Safe Embodied Autonomy",
                "authors_bib": "Wang, Shimin and Guay, Martin",
                "venue": "arXiv preprint arXiv:2612.01234",
                "year": "2026",
                "doi": "10.48550/arxiv.2612.01234",
                "is_conference": False,
                "source": "openalex",
            },
        ]
        self.assertEqual(sync.sync(self.bib), 2)
        text = self.bib.read_text()
        self.assertIn("doi={10.1177/0278364926000001}", text)
        self.assertIn("volume={45}", text)
        self.assertIn("pages={101--125}", text)
        self.assertIn("journal={arXiv preprint arXiv:2612.01234}", text)
        # Re-running with same data is strictly idempotent
        self.assertEqual(sync.sync(self.bib), 0)

    @patch("update_bib.fetch_json")
    def test_serpapi_collection(self, mock_json):
        mock_json.return_value = {
            "author": {"name": "Shimin Wang"},
            "articles": [{
                "citation_id": f"{sync.PROFILE}:serp9999",
                "title": "Adaptive Marine Robotics",
                "authors": "H Wang, S Wang, M Guay",
                "publication": "IEEE Transactions on Robotics, 2026",
                "year": "2026",
            }],
        }
        self.assertEqual(sync.sync(self.bib, serpapi_key="dummy-key"), 1)
        text = self.bib.read_text()
        self.assertIn("Adaptive Marine Robotics", text)
        self.assertIn("journal={IEEE Transactions on Robotics}", text)

    @patch("update_bib.fetch_json")
    def test_openalex_rejects_homonymous_author(self, mock_json):
        mock_json.side_effect = [
            {"id": "https://openalex.org/A5000000001"},
            {"results": [
                {
                    "id": "https://openalex.org/W1",
                    "display_name": "Unrelated Tunnel Boring Study",
                    "publication_year": 2026,
                    "type": "article",
                    "doi": "https://doi.org/10.9999/tunnel1",
                    "primary_location": {"source": {"display_name": "Tunnel Journal"}},
                    "authorships": [
                        {"author": {"display_name": "Shimin Wang", "orcid": None}, "institutions": [{"display_name": "Unknown Tunnel Univ"}]},
                        {"author": {"display_name": "Random Author"}, "institutions": []},
                    ],
                },
                {
                    "id": "https://openalex.org/W2",
                    "display_name": "Verified Control Paper",
                    "publication_year": 2026,
                    "type": "article",
                    "doi": "https://doi.org/10.1109/tac.2026.9999999",
                    "primary_location": {"source": {"display_name": "IEEE Transactions on Automatic Control"}},
                    "biblio": {"volume": "71", "issue": "2", "first_page": "10", "last_page": "22"},
                    "authorships": [
                        {"author": {"display_name": "Shimin Wang", "orcid": f"https://orcid.org/{sync.ORCID}"}, "institutions": [{"display_name": "Lingnan University"}]},
                        {"author": {"display_name": "Martin Guay"}, "institutions": []},
                    ],
                },
            ]},
        ]
        known_t, known_d, _, collabs = sync.extract_known(self.bib.read_text())
        rows = sync.collect_openalex(known_t, known_d, collabs)
        self.assertEqual(len(rows), 1)
        self.assertEqual(rows[0]["title"], "Verified Control Paper")

    def test_doi_underscores_preserved_and_near_duplicates_skipped(self):
        self.bib.write_text(
            "@article{existing,\n"
            "  title={Wake-Aware LiDAR Perception for Unmanned Surface Vehicles via Filtering},\n"
            "  author={Deng, Lihui and Wang, Shimin},\n"
            "  year={2026}\n}\n",
            encoding="utf-8",
        )
        rows = [
            {
                "id": "orcid:dup1",
                "title": "Wake-Aware LiDAR Perception for Uncrewed Surface Vehicles via Filtering",
                "authors_bib": "Deng, Lihui and Wang, Shimin",
                "venue": "IEEE TAES",
                "year": "2026",
                "doi": "10.1109/taes.2026.1",
                "source": "orcid",
            },
            {
                "id": "orcid:new1",
                "title": "New Control Theory Monograph Chapter",
                "authors_bib": "Wang, Shimin and Guay, Martin",
                "venue": "Springer LNCS",
                "year": "2026",
                "doi": "10.1007/978-3-030-22808-8_3",
                "source": "orcid",
            },
        ]
        added = sync.additions(self.bib.read_text(), rows)
        self.assertEqual(len(added), 1)
        self.assertIn("doi={10.1007/978-3-030-22808-8_3}", added[0])
        self.assertNotIn(r"\_", added[0])

    def test_invalid_or_partial_snapshot(self):
        for raw in (b"", b"server error", page(more=True), page() + b"unusual traffic",
                    page().replace(b"Shimin Wang", b"Another Person"),
                    page().replace(b"439H860AAAAJ", b"foreign"),
                    page(title="text } @article{injected"),
                    page(title="&lt;script&gt;"), page(cid="BAD}")):
            self.snapshot.write_bytes(raw)
            with self.assertRaises(ValueError):
                sync.sync(self.bib, self.snapshot)
            self.assertEqual(self.bib.read_bytes(), self.initial)


if __name__ == "__main__":
    unittest.main()
