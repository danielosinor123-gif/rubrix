import logging
from typing import Any
from services.groq_service import GroqService

logger = logging.getLogger(__name__)

SYSTEM_PROMPT_SCHEMA = """You are a JSON Schema generator. Given a description or example, generate a valid JSON Schema (Draft 2020-12).

Rules:
- Return ONLY valid JSON
- Never include markdown formatting
- Use appropriate constraints: type, properties, required, minimum, maximum, enum, pattern, etc.
- Include descriptions for clarity

Example schema:
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "name": { "type": "string", "description": "The person's name" },
    "age": { "type": "integer", "minimum": 0, "description": "Age in years" },
    "email": { "type": "string", "format": "email", "description": "Email address" }
  },
  "required": ["name", "email"]
}"""


class SchemaGeneratorService:
    def __init__(self, groq_service: GroqService):
        self.groq = groq_service

    async def generate_from_text(self, description: str) -> dict:
        schema = await self.groq.generate_json(
            system_prompt=SYSTEM_PROMPT_SCHEMA,
            user_prompt=f"Generate a JSON Schema for data described as:\n\n{description}",
        )
        return schema

    async def generate_from_example(self, example_json: dict | list) -> dict:
        import json

        prompt = f"Generate a JSON Schema that validates this example data:\n\n{json.dumps(example_json, indent=2)}"
        schema = await self.groq.generate_json(
            system_prompt=SYSTEM_PROMPT_SCHEMA,
            user_prompt=prompt,
        )
        return schema
