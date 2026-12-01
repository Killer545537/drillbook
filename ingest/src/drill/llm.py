"""The one place that talks to an LLM provider. Prompts are .md files in prompts/, read at runtime."""

import base64
import os
from functools import cache
from pathlib import Path
from typing import Literal

import anthropic
from anthropic.types.beta import BetaContentBlockParam, BetaImageBlockParam, BetaTextBlockParam
from pydantic import BaseModel

type Content = BetaContentBlockParam
type MediaType = Literal["image/png", "image/webp"]

MODEL = os.environ.get("DRILL_MODEL", "claude-sonnet-5-5")
PROMPTS = Path(__file__).parent / "prompts"
MEDIA_TYPES: dict[str, MediaType] = {".png": "image/png", ".webp": "image/webp"}


@cache
def client() -> anthropic.Anthropic:
    return anthropic.Anthropic()


def image(path: Path) -> BetaImageBlockParam:
    data = base64.standard_b64encode(path.read_bytes()).decode()
    return {"type": "image", "source": {"type": "base64", "media_type": MEDIA_TYPES[path.suffix], "data": data}}


def text(body: str) -> BetaTextBlockParam:
    return {"type": "text", "text": body}


def ask[T: BaseModel](prompt: str, content: list[Content], output: type[T]) -> T:
    """Send the prompt file as the system prompt and `content` as one user turn; return the parsed `output`."""
    with client().beta.messages.stream(
        model=MODEL,
        max_tokens=64000,
        system=(PROMPTS / f"{prompt}.md").read_text(),
        messages=[{"role": "user", "content": content}],
        output_format=output,
        # On a policy decline, the API retries on the model's default fallback instead of failing the stage.
        betas=["server-side-fallback-2026-07-01"],
        fallbacks="default",
    ) as stream:
        message = stream.get_final_message()
    if message.stop_reason != "end_turn" or message.parsed_output is None:
        raise RuntimeError(f"{prompt}: no usable answer from {message.model} (stop_reason={message.stop_reason})")
    return message.parsed_output
