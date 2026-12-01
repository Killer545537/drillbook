from pathlib import Path

from drill.models import McqQuestion, MsqQuestion, NumericQuestion
from drill.structure import Draft, DraftOption, ident, refs, to_question

SHA = "c" * 64


def draft(**changes) -> Draft:
    base = {
        "num": 1,
        "type": "mcq",
        "marks": 1.0,
        "stem": f"Which graph is bipartite?\n\n[img:{SHA}]",
        "options": [DraftOption(key="a", md="$K_3$"), DraftOption(key="b", md=f"[img:{SHA}]")],
        "answer": ["b"],
        "official_explanation": "Because it has no odd cycle.",
        "source_page": 2,
    }
    return Draft.model_validate({**base, **changes})


def test_refs_turns_placeholders_into_asset_links():
    assert refs(f"see [img:{SHA}] here") == f"see ![](asset:{SHA}) here"


def test_mcq_draft_becomes_a_valid_question():
    q = McqQuestion.model_validate(to_question(draft()))
    assert q.answer == "b"
    assert q.marks == 1
    assert q.stem.endswith(f"![](asset:{SHA})")
    assert q.options[1].md == f"![](asset:{SHA})"
    assert q.explanation.generated is None


def test_msq_and_numeric_drafts_become_valid_questions():
    assert MsqQuestion.model_validate(to_question(draft(type="msq", answer=["a", "b"]))).answer == ["a", "b"]
    numeric = to_question(draft(type="numeric", options=[], answer=["49500"], official_explanation="  "))
    q = NumericQuestion.model_validate(numeric)
    assert q.answer == 49500
    assert q.options is None
    assert q.explanation.official is None


def test_invalid_answers_are_kept_for_verify_to_flag():
    assert to_question(draft(answer=["a", "b"]))["answer"] == ["a", "b"]  # an MCQ with two answers
    assert to_question(draft(type="numeric", options=[], answer=["4.5"]))["answer"] == ["4.5"]


def test_ident_reads_course_and_week_from_the_folder():
    assert ident(Path("data/noc26_cs173/w04")) == ("noc26_cs173", 4)
