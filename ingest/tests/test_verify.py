import json

from drill.enrich import THIN, enrich, thin
from drill.models import Week
from drill.verify import check, disagreement, usual_count, verify

SHA = "d" * 64


def checks(week, asset_dir=None, usual=None):
    flags, _ = check(week, asset_dir, usual)
    return [(f["num"], f["check"]) for f in flags]


def test_the_hand_written_week_passes(week):
    assert checks(week, usual=10) == []


def test_schema_errors_are_flagged_per_question(week):
    week["questions"][6]["answer"] = []  # an MSQ needs at least one answer
    week["questions"][2]["answer"] = "5"  # a numeric answer is an integer
    assert checks(week) == [(3, "schema"), (7, "schema")]


def test_superrefine_rules(week):
    q1, q7 = week["questions"][0], week["questions"][6]
    q1["answer"] = "z"
    q7["answer"] = ["b", "b"]
    q7["options"][1]["key"] = "a"
    week["questions"][1]["num"] = 1
    assert sorted(checks(week), key=str) == [
        (1, "answer"),  # "z" is not an option
        (1, "duplicate"),
        (7, "answer"),  # duplicate answer key
        (7, "answer"),  # "b" is no longer an option, reported once per mention like the Zod rule
        (7, "answer"),
        (7, "options"),  # duplicate option key
        (None, "numbering"),
    ]


def test_assets_must_resolve_and_be_used(week, folder):
    week["questions"][0]["stem"] += f"\n\n![](asset:{SHA})"
    assert checks(week) == [(1, "asset")]  # no entry in assets
    week["assets"][SHA] = {"kind": "diagram", "text": "A graph.", "w": 10, "h": 10}
    assert checks(week) == []
    assert checks(week, folder / "assets") == [(1, "asset")]  # no cropped image on disk
    (folder / "assets" / f"{SHA}.webp").write_bytes(b"")
    assert checks(week, folder / "assets") == []
    week["questions"][0]["stem"] = "Stem with the image dropped"
    assert checks(week, folder / "assets") == [(None, "unused-image")]


def test_count_is_compared_with_the_course_s_other_weeks(week, tmp_path):
    for n, count in [(1, 10), (2, 10), (3, 12)]:
        path = tmp_path / "noc26_cs173" / f"w{n:02}" / "questions.json"
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps({"questions": [{}] * count}))
    assert usual_count("noc26_cs173", 4, (tmp_path,)) == 10
    assert usual_count("noc26_cs173", 1, (tmp_path,)) in {10, 12}  # its own week never counts
    assert usual_count("noc26_cs999", 1, (tmp_path,)) is None
    week["questions"].pop()
    assert checks(week, usual=10) == [(None, "count")]


def test_disagreement_compares_answers_by_type(week):
    mcq, numeric, msq = (Week.model_validate(week).questions[i] for i in (0, 2, 6))
    assert disagreement(mcq, ["B"]) is None
    assert disagreement(mcq, ["a"]) is not None
    assert disagreement(numeric, [" 5"]) is None
    assert disagreement(numeric, ["five"]) is not None
    assert disagreement(msq, ["d", "b"]) is None
    assert disagreement(msq, ["b"]) is not None


def test_a_deliberately_broken_key_is_flagged(folder, week, fake_llm):
    week["questions"][0]["answer"] = "a"  # the PDF says (b)
    week["questions"][8]["answer"] = 121  # the PDF says 120
    (folder / "structured.json").write_text(json.dumps(week))
    verify(folder)
    out = json.loads((folder / "verify.json").read_text())
    assert [(f["num"], f["check"]) for f in out["flags"]] == [(1, "solve"), (9, "solve")]
    assert fake_llm == ["solve"] * 10


def test_thin_explanations():
    assert thin(None)
    assert thin("(b)")
    assert not thin("x" * THIN)


def test_enrich_fills_only_thin_explanations_and_keeps_the_key(folder, week, fake_llm):
    week["questions"][1]["explanation"]["official"] = None
    week["questions"][4]["explanation"]["official"] = "Sum of 99 + 98 + … + 1, times 10."
    (folder / "structured.json").write_text(json.dumps(week))
    enrich(folder)
    out = Week.model_validate_json((folder / "questions.json").read_text())
    assert {q.num: q.explanation.generated for q in out.questions if q.explanation.generated} == {
        2: "Generated for 2.",
        5: "Generated for 5.",
    }
    assert [q.answer for q in out.questions] == [q["answer"] for q in week["questions"]]
    assert [q.explanation.official for q in out.questions] == [q["explanation"]["official"] for q in week["questions"]]
    assert fake_llm == ["explain", "explain"]


def test_enrich_drops_figures_no_question_uses(folder, week, fake_llm):
    used, stray = "a" * 64, "b" * 64
    figure = {"kind": "diagram", "text": "A graph.", "w": 10, "h": 10}
    week["assets"] = {used: figure, stray: {**figure, "text": "s 23"}}
    week["questions"][0]["stem"] += f"\n\n![](asset:{used})"
    (folder / "structured.json").write_text(json.dumps(week))
    enrich(folder)
    assert list(Week.model_validate_json((folder / "questions.json").read_text()).assets) == [used]
