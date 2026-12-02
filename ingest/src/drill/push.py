"""Push a week to the site: its images to Cloudflare R2 first, so the site never points at a missing image. Sending
questions.json to POST /api/ingest comes with that endpoint (build step 4)."""

import hashlib
import json
import os
import re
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


def push(folder: Path) -> None:
    client, bucket = r2()
    uploaded, skipped = upload_assets(folder, client, bucket)
    print(f"images: {uploaded} uploaded, {skipped} already in R2")
    print("questions.json: not sent; POST /api/ingest arrives with the rest of build step 4")
