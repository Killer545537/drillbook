"""`drill eval`: re-run the pipeline on every week in evals/ and score it against the hand-checked questions.json.

Each week runs in a copy under data/eval/, so the real week folders and what was pushed stay untouched. `--from
structure` reuses the cached extraction and figure labels (one LLM call a week); `--from extract` re-runs everything
from the PDF, for changes to cropping or layout.
"""

import difflib
import json
import re
import shutil
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from typing import Any

from drill.extract import assets, extract
from drill.structure import structure
from drill.verify import ROOT

EVALS = ROOT / "evals"
RUNS = ROOT / "data" / "eval"
SIMILAR = 0.9  # stems under this similarity, figures masked, count as wrong
JOBS = 3  # weeks structured at once; each is one claude -p or API call


def figures(md: str) -> str:
    """The markdown with every figure reference masked, so changed crops (new hashes) still compare equal."""
    return re.sub(r"asset:[0-9a-f]{64}", "asset:_", md)


def norm(md: str) -> str:
    return re.sub(r"\s+", " ", figures(md)).strip()


def compact(md: str) -> str:
    r"""An option without whitespace, backslashes or braces: `$O(n \log n)$` and `$O(n \ log \ n)$` render alike."""
    return re.sub(r"[\s\\{}]", "", figures(md))


def similar(a: str, b: str) -> float:
    # autojunk off: its heuristic wrecks the ratio of long strings that differ only by a prefix.
    return difflib.SequenceMatcher(None, norm(a), norm(b), autojunk=False).ratio()


def grade(got: list[dict[str, Any]], want: list[dict[str, Any]]) -> list[str]:
    """One line per question that differs from the eval: type, key, marks, options, figure placement and stem text."""
    by_num = {q["num"]: q for q in got}
    issues = []
    for e in want:
        g = by_num.pop(e["num"], None)
        if g is None:
            issues.append(f"Q{e['num']} missing")
            continue
        bad = [f for f in ("type", "answer", "marks") if g[f] != e[f]]
        g_opts, e_opts = g.get("options") or [], e.get("options") or []
        if len(g_opts) != len(e_opts) or any(
            difflib.SequenceMatcher(None, compact(a["md"]), compact(b["md"]), autojunk=False).ratio() < SIMILAR
            for a, b in zip(g_opts, e_opts, strict=True)
        ):
            bad.append("options")
        if figures(g["stem"]).count("asset:_") != figures(e["stem"]).count("asset:_"):
            bad.append("figures")
        ratio = similar(g["stem"], e["stem"])
        if ratio < SIMILAR:
            bad.append(f"stem {ratio:.2f}")
        if bad:
            issues.append(f"Q{e['num']} " + ", ".join(bad))
    issues += [f"Q{n} extra" for n in by_num]
    return issues


def prepare(src: Path, dst: Path, start: str) -> None:
    """Fill a fresh run folder with what `start` reads from the real week folder."""
    shutil.rmtree(dst, ignore_errors=True)
    dst.mkdir(parents=True)
    if start == "extract":
        shutil.copy2(src / "solution.pdf", dst / "solution.pdf")
        return
    for name in ("extract.json", "assets.json"):
        shutil.copy2(src / name, dst / name)
    for name in ("pages", "assets"):
        shutil.copytree(src / name, dst / name)


def run_llm(folder: Path, start: str) -> str | None:
    try:
        if start == "extract":
            assets(folder)
        structure(folder)
    except Exception as e:  # report the week and keep scoring the rest
        return f"{folder.name}: {e}"
    return None


def evaluate(start: str) -> None:
    """Run every eval week from `start`, and print a score per week and in total."""
    weeks = sorted(p.parent for p in EVALS.glob("*/w*/questions.json"))
    folders = [RUNS / w.parent.name / w.name for w in weeks]
    for week, folder in zip(weeks, folders, strict=True):
        prepare(ROOT / "data" / week.parent.name / week.name, folder, start)
        if start == "extract":
            extract(folder)  # Docling is heavy, so one week at a time
    with ThreadPoolExecutor(JOBS) as pool:
        errors = [e for e in pool.map(lambda f: run_llm(f, start), folders) if e]
    for e in errors:
        print(f"error {e}")
    total = wrong = 0
    for week, folder in zip(weeks, folders, strict=True):
        want = json.loads((week / "questions.json").read_text())["questions"]
        out = folder / "structured.json"
        if out.exists():
            issues = grade(json.loads(out.read_text())["questions"], want)
            missed = sum(1 for i in issues if not i.endswith(" extra"))
        else:
            issues, missed = ["no output"], len(want)
        total, wrong = total + len(want), wrong + missed
        print(f"{week.parent.name}/{week.name}: {len(want) - missed}/{len(want)}  " + "; ".join(issues))
    print(f"total: {total - wrong}/{total}")
