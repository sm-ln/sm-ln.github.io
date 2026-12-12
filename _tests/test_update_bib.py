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

    @patch("update_bib.time.sleep")
    @patch("update_bib.download")
    def test_pagination_and_deduplication(self, download, sleep):
        download.side_effect = [page(more=True), page("Feedback AND control.", "more", True),
                                page("Another", "last", venue="Conference on Control, 2026")]
        self.assertEqual(sync.sync(self.bib), 2)
        self.assertEqual(download.call_args_list, [call(0), call(1), call(2)])
        self.assertEqual(sleep.call_count, 2)
        self.assertIn("booktitle={Conference on Control}", self.bib.read_text())

    @patch("update_bib.time.sleep")
    @patch("update_bib.download")
    def test_rate_limiting_and_repeated_pages_never_partially_apply(self, download, sleep):
        for response in (HTTPError("url", 429, "Slow down", {}, None), page(), b"captcha"):
            download.side_effect = [page(more=True), response]
            with self.assertRaises((ValueError, HTTPError)):
                sync.sync(self.bib)
            self.assertEqual(self.bib.read_bytes(), self.initial)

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
