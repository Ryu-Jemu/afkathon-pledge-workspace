"""CLI entrypoint for precomputing pledge scores, quadrants, and JSON artifacts."""

from __future__ import annotations

import argparse
from pathlib import Path

from classifier import classify_pledge
from exporter import export_json
from loader import load_directory
from scorer import score_pledge


def run(raw_dir: Path, output_path: Path, web_sync_path: Path | None = None) -> None:
    pledges, source_files, macro_indicators = load_directory(raw_dir)
    enriched: list[dict] = []
    for pledge in pledges:
        score_info = score_pledge(pledge)
        class_info = classify_pledge(pledge, score_info)
        enriched.append({**pledge, **score_info, **class_info})

    targets = [output_path]
    if web_sync_path is not None:
        targets.append(web_sync_path)

    payload = export_json(enriched, source_files, targets, macro_indicators)
    summary = payload["summary"]
    print(f"Processed {summary['total_count']} pledges from {len(source_files)} files (macro indicators: {len(macro_indicators)} rows).")
    print(f"Quadrants: {summary['quadrant_counts']}")
    for stat in summary["candidate_stats"]:
        print(
            f" - {stat['candidate']}: n={stat['count']}, "
            f"avg_total={stat['avg_total']}, avg_impact={stat['avg_impact']}, avg_sens={stat['avg_sensitivity']}"
        )


def main() -> None:
    root = Path(__file__).resolve().parent.parent
    parser = argparse.ArgumentParser(description="Precompute municipal pledge scores & quadrant JSON.")
    parser.add_argument("--input", type=Path, default=root / "data" / "raw", help="Input directory with CSV/XLSX files")
    parser.add_argument("--output", type=Path, default=root / "data" / "processed" / "pledges.json", help="Output JSON path")
    parser.add_argument("--web-sync", type=Path, default=root / "web" / "src" / "data" / "pledges.json", help="Synced JSON path inside Next.js app")
    args = parser.parse_args()
    run(args.input, args.output, args.web_sync)


if __name__ == "__main__":
    main()
