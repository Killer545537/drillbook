import json
import re
from pathlib import Path

import pytest

from drill import llm

EVAL = Path(__file__).parents[1] / "evals" / "noc26_cs173" / "w01" / "questions.json"


@pytest.fixture
def week() -> dict:
    """The hand-written Week 1, as the structure stage would leave it (no generated explanations yet)."""
    data = json.loads(EVAL.read_text())
    for q in data["questions"]:
        q["explanation"]["generated"] = None
    return data


@pytest.fixture
def folder(tmp_path: Path, week: dict) -> Path:
    """A week folder holding that structured.json."""
    path = tmp_path / "data" / "noc26_cs173" / "w01"
    (path / "assets").mkdir(parents=True)
    (path / "structured.json").write_text(json.dumps(week))
    return path


@pytest.fixture
def fake_llm(monkeypatch: pytest.MonkeyPatch, week: dict) -> list[str]:
    """Stand in for the provider: the solver returns the hand-written key, the explainer a fixed text.

    Returns the prompt names it was called with.
    """
    key = {q["num"]: q["answer"] for q in json.loads(EVAL.read_text())["questions"]}
    calls = []

    def ask(prompt, content, output):
        calls.append(prompt)
        num = int(re.findall(r"^Question (\d+)", content[0]["text"])[0])
        if prompt == "solve":
            answer = key[num]
            return output(working="…", answer=answer if isinstance(answer, list) else [str(answer)])
        return output(explanation=f"Generated for {num}.")

    monkeypatch.setattr(llm, "ask", ask)
    return calls
