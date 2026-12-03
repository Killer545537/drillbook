"""Stage 5: generated explanations where the official one is missing or thin, and the final questions.json. The answer
key is never touched."""

import json
import re
from pathlib import Path

from pydantic import BaseModel

from drill import llm
from drill.models import Week
from drill.verify import ASSET_REF, question_content, texts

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
        q.explanation.generated = generated.explanation  # the only field this stage writes besides `assets`
        count += 1
    # A figure no question uses is a stray crop (verify has flagged it); push would only upload it for nothing.
    used = {sha for q in week.questions for text in texts(q) for sha in ASSET_REF.findall(text)}
    week.assets = {sha: asset for sha, asset in week.assets.items() if sha in used}
    out = week.model_dump(mode="json", by_alias=True)
    (folder / "questions.json").write_text(json.dumps(out, indent=2, ensure_ascii=False) + "\n")
    print(f"enrich: {count} generated explanations; wrote questions.json")
