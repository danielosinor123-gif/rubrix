import json
import logging
from typing import Any
from groq import AsyncGroq
from config import settings
from utils.helpers import extract_json

logger = logging.getLogger(__name__)


class GroqService:
    def __init__(self):
        self.client = AsyncGroq(api_key=settings.groq_api_key)
        self.max_retries = settings.max_retries

    async def generate(
        self,
        system_prompt: str,
        user_prompt: str,
        model: str | None = None,
        temperature: float | None = None,
        max_tokens: int | None = None,
        expect_json: bool = True,
    ) -> str:
        model = model or settings.model_name
        temperature = temperature if temperature is not None else settings.temperature
        max_tokens = max_tokens or settings.max_tokens

        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ]

        for attempt in range(self.max_retries):
            try:
                response = await self.client.chat.completions.create(
                    model=model,
                    messages=messages,
                    temperature=temperature,
                    max_tokens=max_tokens,
                )
                content = response.choices[0].message.content or ""
                if expect_json:
                    parsed = extract_json(content)
                    if parsed is not None:
                        return json.dumps(parsed, ensure_ascii=False)
                    if attempt < self.max_retries - 1:
                        messages.append(
                            {
                                "role": "system",
                                "content": (
                                    "Your previous response was not valid JSON. "
                                    "Return ONLY valid JSON with no markdown formatting."
                                ),
                            }
                        )
                        continue
                return content
            except Exception as e:
                logger.error(f"Groq API error (attempt {attempt + 1}): {e}")
                if attempt == self.max_retries - 1:
                    raise
        return ""

    async def generate_json(
        self,
        system_prompt: str,
        user_prompt: str,
        model: str | None = None,
        temperature: float | None = None,
    ) -> dict | list:
        raw = await self.generate(system_prompt, user_prompt, model, temperature)
        parsed = extract_json(raw)
        if parsed is not None:
            return parsed
        repair_prompt = (
            f"Fix the following JSON so it is valid. Return ONLY the fixed JSON:\n\n{raw}"
        )
        for attempt in range(self.max_retries):
            try:
                response = await self.client.chat.completions.create(
                    model=model or settings.json_model,
                    messages=[
                        {
                            "role": "system",
                            "content": "You are a JSON repair tool. Return ONLY valid JSON.",
                        },
                        {"role": "user", "content": repair_prompt},
                    ],
                    temperature=0,
                    max_tokens=settings.max_tokens,
                )
                content = response.choices[0].message.content or ""
                parsed = extract_json(content)
                if parsed is not None:
                    return parsed
            except Exception as e:
                logger.error(f"JSON repair error (attempt {attempt + 1}): {e}")
        msg = "Failed to generate valid JSON after all retries"
        raise ValueError(msg)
