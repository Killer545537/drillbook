"""Stage 4: deterministic checks (the schema's superRefine rules and more), then an independent solve."""

import json
import re
from collections import Counter
from pathlib import Path
from typing import Any

from pydantic import BaseModel, ValidationError

from drill import llm
from drill.models import McqQuestion, MsqQuestion, NumericQuestion, Week
from drill.structure import ident

type Question = McqQuestion | MsqQuestion | NumericQuestion
type Flag = dict[str, Any]  # {"num": int | None, "check": str, "message": str}

ROOT = Path(__file__).parents[2]
ASSET_REF = re.compile(r"asset:([0-9a-f]{64})")
MODELS: dict[str, type[Question]] = {"mcq": McqQuestion, "msq": MsqQuestion, "numeric": NumericQuestion}


def flag(num: int | None, check: str, message: str) -> Flag:
    return {"num": num, "check": check, "message": message}


def texts(q: Question) -> list[str]:
    return [t for t in (q.stem, q.explanation.official, q.explanation.generated, *(o.md for o in q.options or [])) if t]


def usual_count(course: str, week: int, roots: tuple[Path, ...] = (ROOT / "data", ROOT / "evals")) -> int | None:
    """The most common question count among the course's other weeks, or None for its first week."""
    counts = Counter(
        len(json.loads(path.read_text())["questions"])
        for root in roots
        for path in (root / course).glob("w*/questions.json")
        if path.parent.name != f"w{week:02}"
    )
    return counts.most_common(1)[0][0] if counts else None


def check(week: dict[str, Any], asset_dir: Path | None, usual: int | None) -> tuple[list[Flag], list[Question]]:
    """Return the flags and the questions that are valid on their own."""
    flags, questions = [], []
    for raw in week.get("questions", []):
        num = raw.get("num")
        model = MODELS.get(raw.get("type"))
        if model is None:
            flags.append(flag(num, "schema", f"unknown type {raw.get('type')!r}"))
            continue
        try:
            questions.append(model.model_validate_json(json.dumps(raw), strict=True))
        except ValidationError as e:
            flags += [flag(num, "schema", f"{'.'.join(map(str, err['loc']))}: {err['msg']}") for err in e.errors()]
    if not flags:
        try:
            Week.model_validate_json(json.dumps(week), strict=True)
        except ValidationError as e:
            flags += [flag(None, "schema", f"{'.'.join(map(str, err['loc']))}: {err['msg']}") for err in e.errors()]

    # The cross-field rules in schema/questions.ts's superRefine.
    assets = week.get("assets", {})
    used = set()
    for num, n in Counter(q.num for q in questions).items():
        if n > 1:
            flags.append(flag(num, "duplicate", f"question {num} appears {n} times"))
    for q in questions:
        if not isinstance(q, NumericQuestion):
            keys = [o.key for o in q.options]
            answer = [q.answer] if isinstance(q, McqQuestion) else q.answer
            if len(set(keys)) != len(keys):
                flags.append(flag(q.num, "options", "duplicate option key"))
            if len(set(answer)) != len(answer):
                flags.append(flag(q.num, "answer", "duplicate answer key"))
            flags += [flag(q.num, "answer", f'answer "{k}" is not an option') for k in answer if k not in keys]
        for text in texts(q):
            for sha in ASSET_REF.findall(text):
                used.add(sha)
                if sha not in assets:
                    flags.append(flag(q.num, "asset", f"asset:{sha} has no entry in assets"))
                elif asset_dir is not None and not (asset_dir / f"{sha}.webp").exists():
                    flags.append(flag(q.num, "asset", f"asset:{sha} has no cropped image"))

    # Signs of dropped or mis-assigned content.
    flags += [
        flag(None, "unused-image", f"asset:{sha} is not used by any question") for sha in assets if sha not in used
    ]
    nums = sorted(q.get("num") for q in week.get("questions", []) if isinstance(q.get("num"), int))
    if nums != list(range(1, len(nums) + 1)):
        flags.append(flag(None, "numbering", f"question numbers are {nums}, not 1 to {len(nums)}"))
    if usual is not None and len(nums) != usual:
        flags.append(flag(None, "count", f"{len(nums)} questions; this course's other weeks have {usual}"))
    return flags, questions


def question_content(q: Question, folder: Path) -> list[llm.Content]:
    """A question as an LLM sees it: text first, then each referenced figure."""
    body = f"Question {q.num} ({q.type})\n\n{q.stem}"
    if q.options:
        body += "\n\n" + "\n".join(f"({o.key}) {o.md}" for o in q.options)
    content: list[llm.Content] = [llm.text(body)]
    for sha in dict.fromkeys(ASSET_REF.findall(body)):
        content += [llm.text(f"Figure asset:{sha}"), llm.image(folder / "assets" / f"{sha}.webp")]
    return content


def disagreement(q: Question, answer: list[str]) -> str | None:
    """Compare an independent answer with the official key; None when they agree."""
    if isinstance(q, NumericQuestion):
        agrees = len(answer) == 1 and answer[0].strip().lstrip("-").isdigit() and int(answer[0]) == q.answer
    else:
        agrees = {a.strip().lower() for a in answer} == ({q.answer} if isinstance(q, McqQuestion) else set(q.answer))
    return None if agrees else f"independent solve answered {answer}, the key says {q.answer!r}"


class Solution(BaseModel):
    working: str
    answer: list[str]


def verify(folder: Path) -> None:
    course, week = ident(folder)
    data = json.loads((folder / "structured.json").read_text())
    flags, questions = check(data, folder / "assets", usual_count(course, week))

    solved = {}
    for q in questions:
        solution = llm.ask("solve", question_content(q, folder), Solution)
        solved[q.num] = solution.answer
        if problem := disagreement(q, solution.answer):
            flags.append(flag(q.num, "solve", problem))

    out = {"flags": flags, "solved": solved}
    (folder / "verify.json").write_text(json.dumps(out, indent=2, ensure_ascii=False) + "\n")
    print(f"verify: {len(flags)} flags")
    for f in flags:
        print(f"  {'Q' + str(f['num']) if f['num'] else 'week'} [{f['check']}] {f['message']}")
