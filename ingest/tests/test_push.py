import hashlib
import json
from pathlib import Path

import pytest
from botocore.exceptions import ClientError

from drill.push import account_id, source, upload_assets


class FakeR2:
    """head_object and put_object over a dict, failing like R2 does for a missing key."""

    def __init__(self, keys: set[str]) -> None:
        self.objects: dict[str, dict] = {key: {} for key in keys}

    def head_object(self, Bucket: str, Key: str) -> dict:
        if Key not in self.objects:
            raise ClientError({"Error": {"Code": "404"}}, "HeadObject")
        return {}

    def put_object(self, Bucket: str, Key: str, **kwargs: object) -> dict:
        self.objects[Key] = kwargs
        return {}


def week_with(folder: Path, images: list[bytes]) -> list[str]:
    (folder / "assets").mkdir(parents=True)
    shas = []
    for data in images:
        sha = hashlib.sha256(data).hexdigest()
        (folder / "assets" / f"{sha}.webp").write_bytes(data)
        shas.append(sha)
    (folder / "questions.json").write_text(json.dumps({"assets": {sha: {} for sha in shas}}))
    return shas


def test_uploads_only_images_not_in_r2(tmp_path: Path) -> None:
    new, old = week_with(tmp_path, [b"new image", b"old image"])
    r2 = FakeR2({f"assets/{old}.webp"})
    assert upload_assets(tmp_path, r2, "drillbook") == (1, 1)  # ty: ignore[invalid-argument-type]
    sent = r2.objects[f"assets/{new}.webp"]
    assert sent["Body"] == b"new image"
    assert sent["ContentType"] == "image/webp"
    assert "immutable" in str(sent["CacheControl"])


def test_refuses_an_image_whose_bytes_do_not_match_its_name(tmp_path: Path) -> None:
    (sha,) = week_with(tmp_path, [b"original"])
    (tmp_path / "assets" / f"{sha}.webp").write_bytes(b"re-encoded")
    with pytest.raises(SystemExit, match="does not hash to its name"):
        upload_assets(tmp_path, FakeR2(set()), "drillbook")  # ty: ignore[invalid-argument-type]


def test_account_id_from_the_id_or_the_endpoint_url() -> None:
    raw = "0123456789abcdef0123456789abcdef"
    assert account_id(raw) == raw
    assert account_id(f"https://{raw}.r2.cloudflarestorage.com") == raw
    with pytest.raises(SystemExit):
        account_id("https://example.com")


def test_source_from_extract_or_by_hand(tmp_path: Path) -> None:
    assert source(tmp_path) == {"pdfSha256": None, "parserVersion": 0}  # by hand, no PDF
    (tmp_path / "solution.pdf").write_bytes(b"%PDF")
    assert source(tmp_path) == {"pdfSha256": hashlib.sha256(b"%PDF").hexdigest(), "parserVersion": 0}
    (tmp_path / "extract.json").write_text(json.dumps({"pdfSha256": "ab" * 32, "parserVersion": 3, "pages": []}))
    assert source(tmp_path) == {"pdfSha256": "ab" * 32, "parserVersion": 3}
