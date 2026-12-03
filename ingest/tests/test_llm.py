import json
import subprocess
from typing import Any

import pytest
from pydantic import BaseModel

from drill import llm


class Answer(BaseModel):
    key: str


def fake_run(stdout: str, code: int = 0):
    def run(command: list[str], **kwargs: Any) -> subprocess.CompletedProcess[str]:
        turn = json.loads(kwargs["input"])
        assert turn["message"]["content"] == [llm.text("Q1")]
        assert command[command.index("--json-schema") + 1] == json.dumps(Answer.model_json_schema())
        assert command[command.index("--model") + 1] == "claude-sonnet-5-5"
        return subprocess.CompletedProcess(command, code, stdout, "")

    return run


def events(*items: dict[str, Any]) -> str:
    return "\n".join(json.dumps(i) for i in items) + "\n"


def test_claude_code_returns_the_structured_output(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(llm, "MODEL", "claude-opus-5-5")  # DRILL_MODEL must not reach claude -p
    out = events({"type": "system", "subtype": "init"}, {"type": "result", "structured_output": {"key": "B"}})
    monkeypatch.setattr(subprocess, "run", fake_run(out))
    assert llm.claude_code("solve", [llm.text("Q1")], Answer) == Answer(key="B")


@pytest.mark.parametrize(
    ("stdout", "code"),
    [
        (events({"type": "result", "is_error": True, "result": "Not logged in"}), 1),
        (events({"type": "result", "subtype": "error_max_structured_output_retries"}), 0),
        ("", 1),
    ],
)
def test_claude_code_raises_without_a_structured_output(
    monkeypatch: pytest.MonkeyPatch, stdout: str, code: int
) -> None:
    monkeypatch.setattr(subprocess, "run", fake_run(stdout, code))
    with pytest.raises(RuntimeError, match="no usable answer from claude -p"):
        llm.claude_code("solve", [llm.text("Q1")], Answer)
