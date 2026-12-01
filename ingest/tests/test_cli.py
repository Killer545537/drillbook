import json

import pytest

from drill import cli


def test_rejects_a_course_that_is_not_an_nptel_run_id(capsys):
    with pytest.raises(SystemExit):
        cli.main(["run", "--stage", "verify", "--course", "cs173", "--week", "1"])
    assert "not an NPTEL run id" in capsys.readouterr().err


def test_run_re_runs_one_stage_in_the_week_folder(monkeypatch, tmp_path, folder, fake_llm):
    monkeypatch.setattr(cli, "ROOT", tmp_path)  # the fixture's week folder is tmp_path/data/noc26_cs173/w01
    cli.main(["run", "--stage", "enrich", "--course", "noc26_cs173", "--week", "1"])
    out = json.loads((folder / "questions.json").read_text())
    assert len(out["questions"]) == 10
    assert fake_llm == []  # every official explanation in Week 1 is substantial
