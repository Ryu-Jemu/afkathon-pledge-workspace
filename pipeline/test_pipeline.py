"""Unit tests for the pledge scoring and classification pipeline."""

from __future__ import annotations

import json
import unittest
from pathlib import Path

from classifier import classify_pledge
from loader import load_directory
from scorer import score_pledge


class PipelineTests(unittest.TestCase):
    def test_load_and_enrich_real_csvs(self) -> None:
        root = Path(__file__).resolve().parent.parent
        pledges, files, macro = load_directory(root / "data" / "raw")
        self.assertEqual(len(files), 9)
        self.assertGreaterEqual(len(pledges), 600)
        self.assertGreater(len(macro), 0)

        for pledge in pledges:
            scored = score_pledge(pledge)
            classified = classify_pledge(pledge, scored)
            self.assertGreaterEqual(scored["scores"]["total"], 0)
            self.assertLessEqual(scored["scores"]["total"], 100)
            self.assertIn(classified["quadrant"], ("Q1", "Q2", "Q3", "Q4"))
            self.assertTrue(classified["impact"]["reason"])
            self.assertTrue(classified["sensitivity"]["reason"])

    def test_processed_json_exists_and_valid(self) -> None:
        root = Path(__file__).resolve().parent.parent
        out_path = root / "data" / "processed" / "pledges.json"
        self.assertTrue(out_path.exists())
        payload = json.loads(out_path.read_text(encoding="utf-8"))
        self.assertEqual(payload["summary"]["total_count"], len(payload["pledges"]))
        self.assertEqual(len(payload["summary"]["candidate_stats"]), 8)


if __name__ == "__main__":
    unittest.main()
