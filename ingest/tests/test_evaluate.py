import copy
import json
import re

from drill.evaluate import EVALS, grade

WEEK = json.loads((EVALS / "noc26_cs173" / "w05" / "questions.json").read_text())["questions"]
FIGURE = re.compile(r"asset:[0-9a-f]{64}")


def test_an_eval_matches_itself() -> None:
    assert grade(WEEK, WEEK) == []


def test_new_figure_hashes_still_match() -> None:
    rehashed = json.loads(FIGURE.sub("asset:" + "f" * 64, json.dumps(WEEK)))
    assert rehashed != WEEK
    assert grade(rehashed, WEEK) == []


def test_each_kind_of_difference_is_reported() -> None:
    got = copy.deepcopy(WEEK)
    with_figure = next(q for q in got if "asset:" in q["stem"])
    with_figure["stem"] = re.sub(r"!\[\]\(asset:[0-9a-f]{64}\)", "", with_figure["stem"])
    got[0]["answer"] = "zz"
    del got[-1]
    issues = grade(got, WEEK)
    assert f"Q{got[0]['num']} answer" in issues
    assert any(i.startswith(f"Q{with_figure['num']} ") and "figures" in i for i in issues)
    assert f"Q{WEEK[-1]['num']} missing" in issues
