"""Push a week to the site: its images to Cloudflare R2 first, so the site never points at a missing image, then
questions.json to the site's POST /api/ingest."""

import hashlib
import json
import os
import re
import urllib.error
import urllib.request
from pathlib import Path
from typing import TYPE_CHECKING

import boto3
from botocore.exceptions import ClientError

if TYPE_CHECKING:
    from types_boto3_s3 import S3Client

ENV = ("R2_ACCOUNT_ID", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY", "R2_BUCKET")
# Keys are content hashes, so an object's bytes never change and browsers may keep it for good.
CACHE = "public, max-age=31536000, immutable"


def account_id(value: str) -> str:
    """The 32-character account ID, given either it or the S3 endpoint URL that contains it (both are on the R2 page)."""
    match = re.fullmatch(r"(?:https://)?([0-9a-f]{32})(?:\.r2\.cloudflarestorage\.com)?/?", value.strip())
    if match is None:
        raise SystemExit("R2_ACCOUNT_ID should be the 32-character account ID or the R2 S3 endpoint URL")
    return match[1]


def r2() -> tuple["S3Client", str]:
    """An S3 client for R2 and the bucket name, from the environment (ingest/.env; see .env.example)."""
    missing = [name for name in ENV if not os.environ.get(name)]
    if missing:
        raise SystemExit(f"set {', '.join(missing)} in ingest/.env (see ingest/.env.example)")
    client = boto3.client(
        "s3",
        endpoint_url=f"https://{account_id(os.environ['R2_ACCOUNT_ID'])}.r2.cloudflarestorage.com",
        aws_access_key_id=os.environ["R2_ACCESS_KEY_ID"],
        aws_secret_access_key=os.environ["R2_SECRET_ACCESS_KEY"],
        region_name="auto",
    )
    return client, os.environ["R2_BUCKET"]


def exists(client: "S3Client", bucket: str, key: str) -> bool:
    try:
        client.head_object(Bucket=bucket, Key=key)
    except ClientError as error:
        if error.response.get("Error", {}).get("Code") in ("404", "NoSuchKey", "NotFound"):
            return False
        raise
    return True


def upload_assets(folder: Path, client: "S3Client", bucket: str) -> tuple[int, int]:
    """Uploads every image questions.json lists to assets/<sha256>.webp, skipping ones already in R2 (a recycled
    question's figure is never sent twice). Returns (uploaded, skipped)."""
    shas = sorted(json.loads((folder / "questions.json").read_text())["assets"])
    uploaded = skipped = 0
    for sha in shas:
        path = folder / "assets" / f"{sha}.webp"
        data = path.read_bytes()
        # The key promises these exact bytes; a renamed or re-encoded file would break that for good.
        if hashlib.sha256(data).hexdigest() != sha:
            raise SystemExit(f"{path} does not hash to its name; re-run the extract stage")
        key = f"assets/{sha}.webp"
        if exists(client, bucket, key):
            skipped += 1
            continue
        client.put_object(Bucket=bucket, Key=key, Body=data, ContentType="image/webp", CacheControl=CACHE)
        uploaded += 1
    return uploaded, skipped


def source(folder: Path) -> dict:
    """Where the week came from, for the site's `sources` table: what the extract stage recorded, or, for a week
    transcribed by hand, parser version 0 and the hash of the PDF if it is in the folder."""
    extract = folder / "extract.json"
    if extract.exists():
        recorded = json.loads(extract.read_text())
        return {"pdfSha256": recorded["pdfSha256"], "parserVersion": recorded["parserVersion"]}
    pdfs = sorted(folder.glob("*.pdf"))
    return {"pdfSha256": hashlib.sha256(pdfs[0].read_bytes()).hexdigest() if pdfs else None, "parserVersion": 0}


def post_week(folder: Path) -> dict:
    """Sends questions.json to POST /api/ingest with the bearer token; returns the site's counts."""
    missing = [name for name in ("SITE_URL", "INGEST_TOKEN") if not os.environ.get(name)]
    if missing:
        raise SystemExit(f"set {', '.join(missing)} in ingest/.env (see ingest/.env.example)")
    body = {"week": json.loads((folder / "questions.json").read_text()), "source": source(folder)}
    request = urllib.request.Request(
        f"{os.environ['SITE_URL'].rstrip('/')}/api/ingest",
        data=json.dumps(body).encode(),
        headers={"Content-Type": "application/json", "Authorization": f"Bearer {os.environ['INGEST_TOKEN']}"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=60) as response:
            return json.loads(response.read())
    except urllib.error.HTTPError as error:
        raise SystemExit(f"the site refused the week ({error.code}): {error.read().decode()}") from None


def push(folder: Path) -> None:
    client, bucket = r2()
    uploaded, skipped = upload_assets(folder, client, bucket)
    print(f"images: {uploaded} uploaded, {skipped} already in R2")
    result = post_week(folder)
    print(f"questions: {result['inserted']} new, {result['updated']} updated, {result['retired']} retired")
