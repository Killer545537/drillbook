"""Stage 3: an LLM turns page markdown (with figure placeholders) and page renders into Week-shaped questions."""

import json
import re
from pathlib import Path
from typing import Any, Literal

from pydantic import BaseModel

from drill import llm

IMG = re.compile(r"\[img:([0-9a-f]{64})\]")


class DraftOption(BaseModel):
    key: str
    md: str


# What the LLM returns per question: flat on purpose, and `to_question` reshapes it to the schema. (No docstring:
# pydantic would send it to the model as the schema's description.)
class Draft(BaseModel):
    num: int
    type: Literal["mcq", "msq", "numeric"]
    marks: float
    stem: str
    options: list[DraftOption]
    answer: list[str]
    official_explanation: str | None
    source_page: int


class Drafts(BaseModel):
    questions: list[Draft]


def ident(folder: Path) -> tuple[str, int]:
    """A week folder is `<data>/<course>/w<NN>`."""
    return folder.parent.name, int(folder.name.removeprefix("w"))


def refs(md: str) -> str:
    """Turn any placeholder the LLM left in place into an asset reference."""
    return IMG.sub(r"![](asset:\1)", md)


def to_question(d: Draft) -> dict[str, Any]:
    """Reshape a draft into the schema's question shape. Invalid shapes are kept as-is for verify to flag."""
    answer: Any = d.answer
    if d.type == "numeric":
        answer = int(d.answer[0]) if len(d.answer) == 1 and re.fullmatch(r"-?\d+", d.answer[0].strip()) else d.answer
    elif d.type == "mcq" and len(d.answer) == 1:
        answer = d.answer[0]
    official = refs(d.official_explanation) if d.official_explanation and d.official_explanation.strip() else None
    return {
        "num": d.num,
        "type": d.type,
        "marks": int(d.marks) if d.marks.is_integer() else d.marks,
        "stem": refs(d.stem),
        "options": None if d.type == "numeric" else [{"key": o.key, "md": refs(o.md)} for o in d.options],
        "answer": answer,
        "explanation": {"official": official, "generated": None},
        "sourcePage": d.source_page,
    }


def structure(folder: Path) -> None:
    course, week = ident(folder)
    extracted = json.loads((folder / "extract.json").read_text())
    assets = json.loads((folder / "assets.json").read_text())

    content: list[llm.Content] = []
    for page in extracted["pages"]:
        content.append(llm.text(f"## Page {page['page']}\n\n{page['md']}"))
        content.append(llm.image(folder / "pages" / f"p{page['page']:02}.png"))
    figures = "\n\n".join(f"- [img:{sha}] ({a['kind']}): {a['text']}" for sha, a in assets.items()) or "None."
    content.append(llm.text(f"## Figures\n\n{figures}"))

    drafts = llm.ask("structure", content, Drafts)
    out = {"course": course, "week": week, "questions": [to_question(d) for d in drafts.questions], "assets": assets}
    (folder / "structured.json").write_text(json.dumps(out, indent=2, ensure_ascii=False) + "\n")
    print(f"structure: {len(drafts.questions)} questions")
