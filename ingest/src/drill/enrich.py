"""Stage 5: generated explanations where the official one is missing or thin. The answer key is never touched."""

import json
import re
from pathlib import Path

from pydantic import BaseModel

from drill import llm
from drill.models import Week
from drill.verify import question_content

THIN = 120  # characters; an official explanation shorter than this rarely explains anything


class Generated(BaseModel):
    explanation: str


def thin(official: str | None) -> bool:
    return official is None or len(re.sub(r"\s+", " ", official).strip()) < THIN


def enrich(folder: Path) -> None:
    week = Week.model_validate_json((folder / "structured.json").read_text(), strict=True)
    count = 0
    for q in week.questions:
        if not thin(q.explanation.official):
            continue
        official = f"Official answer: {q.answer!r}\n\nOfficial explanation: {q.explanation.official or 'none'}"
        generated = llm.ask("explain", [*question_content(q, folder), llm.text(official)], Generated)
        q.explanation.generated = generated.explanation  # the only field this stage writes
        count += 1
    out = week.model_dump(mode="json", by_alias=True)
    (folder / "questions.json").write_text(json.dumps(out, indent=2, ensure_ascii=False) + "\n")
    print(f"enrich: {count} generated explanations; wrote questions.json")
