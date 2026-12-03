"""The one place that talks to an LLM provider. Prompts are .md files in prompts/, read at runtime.

Two backends, picked by DRILL_LLM: "api" (default) calls the Claude API with ANTHROPIC_API_KEY; "claude-code" runs
`claude -p` on your Claude subscription login, for when there is no API key.
"""

import base64
import json
import os
import subprocess
import tempfile
from functools import cache
from pathlib import Path
from typing import Literal

import anthropic
from anthropic.types.beta import BetaContentBlockParam, BetaImageBlockParam, BetaTextBlockParam
from pydantic import BaseModel

type Content = BetaContentBlockParam
type MediaType = Literal["image/png", "image/webp"]

MODEL = os.environ.get("DRILL_MODEL", "claude-sonnet-5-5")  # the API backend only
# claude -p is pinned: it draws on the subscription's usage limits, so it never runs a costlier model.
CLAUDE_CODE_MODEL = "claude-sonnet-5-5"
BACKEND = os.environ.get("DRILL_LLM", "api")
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


def claude_code[T: BaseModel](prompt: str, content: list[Content], output: type[T]) -> T:
    """`ask` through `claude -p`: no tools, no settings files, hooks, MCP servers or session saved, run from an empty
    folder so no CLAUDE.md is found. The user turn goes in on stdin as stream-json, so images pass as they are."""
    turn = {"type": "user", "message": {"role": "user", "content": content}}
    command = [
        *("claude", "-p", "--restricted", "--strict-mcp-config", "--tools", "", "--disable-slash-commands"),
        *("--no-session-persistence", "--input-format", "stream-json", "--output-format", "stream-json", "--verbose"),
        *("--model", CLAUDE_CODE_MODEL, "--system-prompt", (PROMPTS / f"{prompt}.md").read_text()),
        *("--json-schema", json.dumps(output.model_json_schema())),
    ]
    with tempfile.TemporaryDirectory() as empty:
        run = subprocess.run(command, input=json.dumps(turn), capture_output=True, text=True, cwd=empty, check=False)
    events = [json.loads(line) for line in run.stdout.splitlines() if line.startswith("{")]
    result = next((e for e in reversed(events) if e.get("type") == "result"), {})
    if run.returncode != 0 or result.get("is_error") or "structured_output" not in result:
        reason = result.get("result") or result.get("subtype") or run.stderr.strip() or f"exit {run.returncode}"
        raise RuntimeError(f"{prompt}: no usable answer from claude -p ({reason})")
    return output.model_validate(result["structured_output"])


def ask[T: BaseModel](prompt: str, content: list[Content], output: type[T]) -> T:
    """Send the prompt file as the system prompt and `content` as one user turn; return the parsed `output`."""
    if BACKEND == "claude-code":
        return claude_code(prompt, content, output)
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
