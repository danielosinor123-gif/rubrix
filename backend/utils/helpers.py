import json
import re
import logging
from typing import Any

logger = logging.getLogger(__name__)


def extract_json(text: str) -> dict | list | None:
    text = text.strip()
    if text.startswith("```"):
        match = re.search(r"```(?:json)?\s*([\s\S]*?)```", text)
        if match:
            text = match.group(1).strip()
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass
    brace_start = text.find("{")
    brace_end = text.rfind("}")
    bracket_start = text.find("[")
    bracket_end = text.rfind("]")
    candidates = []
    if brace_start != -1 and brace_end != -1 and brace_end > brace_start:
        candidates.append(text[brace_start : brace_end + 1])
    if bracket_start != -1 and bracket_end != -1 and bracket_end > bracket_start:
        candidates.append(text[bracket_start : bracket_end + 1])
    for candidate in candidates:
        try:
            return json.loads(candidate)
        except json.JSONDecodeError:
            continue
    return None


def format_json(data: Any, indent: int = 2) -> str:
    return json.dumps(data, indent=indent, ensure_ascii=False)


def minify_json(data: Any) -> str:
    return json.dumps(data, separators=(",", ":"), ensure_ascii=False)


def validate_json_string(s: str) -> tuple[bool, str | None, Any]:
    try:
        parsed = json.loads(s)
        return True, None, parsed
    except json.JSONDecodeError as e:
        return False, str(e), None
