import json
from pathlib import Path

import pytest
from pydantic import ValidationError

from drill.models import Week

FILES = sorted((Path(__file__).parents[1] / "evals").glob("*/w*/questions.json"))


@pytest.mark.parametrize("path", FILES, ids=lambda p: f"{p.parent.parent.name}/{p.parent.name}")
def test_eval_validates_and_round_trips(path):
    raw = json.loads(path.read_text())
    week = Week.model_validate(raw)
    assert week.model_dump(mode="json", by_alias=True) == raw


def test_rejects_unknown_field():
    raw = json.loads(FILES[0].read_text())
    raw["questions"][0]["hint"] = "x"
    with pytest.raises(ValidationError):
        Week.model_validate(raw)
