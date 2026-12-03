"""`drill`: turn one NPTEL solution PDF into a week folder under ingest/data/<course>/w<NN>/."""

import argparse
import re
import shutil
from collections.abc import Callable
from pathlib import Path

from drill.enrich import enrich
from drill.evaluate import evaluate
from drill.extract import assets, extract
from drill.push import push
from drill.structure import structure
from drill.verify import ROOT, verify

# Each stage reads the previous stage's output from the week folder, so any one can be re-run alone.
STAGES: dict[str, Callable[[Path], None]] = {
    "extract": extract,  # PDF -> pages/, assets/*.webp, extract.json
    "assets": assets,  # extract.json -> assets.json
    "structure": structure,  # extract.json, assets.json -> structured.json
    "verify": verify,  # structured.json -> verify.json
    "enrich": enrich,  # structured.json -> questions.json
}


def course_id(value: str) -> str:
    if not re.fullmatch(r"noc\d{2}_[a-z]+\d+", value):
        raise argparse.ArgumentTypeError(f"{value!r} is not an NPTEL run id like noc26_cs173")
    return value


def main(argv: list[str] | None = None) -> None:
    parser = argparse.ArgumentParser(prog="drill", description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    ingest = commands.add_parser("ingest", help="run every stage, extract through enrich")
    ingest.add_argument("pdf", type=Path)
    run = commands.add_parser("run", help="re-run one stage from the week folder's cached inputs")
    run.add_argument("--stage", choices=STAGES, required=True)
    send = commands.add_parser(
        "push", help="upload the week's images to R2, then its questions to the site (reads ingest/.env)"
    )
    score = commands.add_parser("eval", help="re-run the pipeline on every week in evals/ and score it")
    score.add_argument("--from", dest="start", choices=("structure", "extract"), default="structure")
    for command in (ingest, run, send):
        command.add_argument("--course", type=course_id, required=True)
        command.add_argument("--week", type=int, required=True)
    args = parser.parse_args(argv)
    if args.command == "eval":
        evaluate(args.start)
        return

    folder = ROOT / "data" / args.course / f"w{args.week:02}"
    folder.mkdir(parents=True, exist_ok=True)
    if args.command == "run":
        STAGES[args.stage](folder)
        return
    if args.command == "push":
        push(folder)
        return
    if args.pdf.resolve().parent != folder.resolve():
        shutil.copy2(args.pdf, folder / args.pdf.name)
    for stage in STAGES.values():
        stage(folder)
