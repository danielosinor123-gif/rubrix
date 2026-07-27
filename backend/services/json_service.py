import json
import logging
from typing import Any
from services.groq_service import GroqService
from utils.helpers import format_json, minify_json, validate_json_string

logger = logging.getLogger(__name__)

SYSTEM_PROMPT_JSON = """You are a JSON generation assistant. Your task is to extract structured JSON data from unstructured text.

Rules:
- Return ONLY valid JSON
- Never include markdown formatting or code blocks
- Never include explanations
- Infer the most logical JSON structure from the text
- Use appropriate data types (strings, numbers, booleans, arrays, objects)
- If the text contains multiple entities, return an array of objects
- If a single entity, return a single object"""

SYSTEM_PROMPT_SCHEMA = """You are a JSON Schema generator. Given a JSON object, generate a valid JSON Schema (Draft 2020-12) that describes it.

Rules:
- Return ONLY valid JSON Schema
- Never include markdown formatting
- Include type, properties, required fields, and appropriate constraints
- Use descriptions for each field"""


class JsonService:
    def __init__(self, groq_service: GroqService):
        self.groq = groq_service

    async def text_to_json(self, text: str) -> dict | list:
        result = await self.groq.generate_json(
            system_prompt=SYSTEM_PROMPT_JSON,
            user_prompt=f"Convert the following text to JSON:\n\n{text}",
        )
        return result

    def validate_json(self, content: str) -> dict:
        is_valid, error, parsed = validate_json_string(content)
        return {
            "valid": is_valid,
            "error": error,
            "parsed": parsed if is_valid else None,
            "formatted": format_json(parsed) if is_valid else None,
            "minified": minify_json(parsed) if is_valid else None,
        }

    def pretty_format(self, content: str) -> dict:
        is_valid, error, parsed = validate_json_string(content)
        if not is_valid:
            return {"success": False, "error": error}
        return {"success": True, "formatted": format_json(parsed)}

    def minify(self, content: str) -> dict:
        is_valid, error, parsed = validate_json_string(content)
        if not is_valid:
            return {"success": False, "error": error}
        return {"success": True, "minified": minify_json(parsed)}

    async def generate_schema(self, content: str) -> dict:
        is_valid, error, parsed = validate_json_string(content)
        if not is_valid:
            return {"success": False, "error": error}
        schema = await self.groq.generate_json(
            system_prompt=SYSTEM_PROMPT_SCHEMA,
            user_prompt=f"Generate a JSON Schema for this JSON:\n\n{json.dumps(parsed, indent=2)}",
        )
        return {"success": True, "schema": schema}
