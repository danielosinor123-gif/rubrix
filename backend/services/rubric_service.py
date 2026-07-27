import json
import logging
from typing import Any
from services.groq_service import GroqService
from utils.validators import validate_rubric_structure

logger = logging.getLogger(__name__)

SYSTEM_PROMPT_RUBRIC = """You are a professional rubric generator for evaluating AI responses. Given a task description, generate a comprehensive evaluation rubric.

Rules:
- Return ONLY valid JSON
- Never include markdown formatting or code blocks
- The rubric must have a "criteria" array

Each criterion must have:
- "name": string
- "weight": number (0-100, all weights should sum to 100)
- "description": string explaining what this criterion measures
- "levels": array of integers [1,2,3,4,5] indicating scoring levels

Example:
{
  "criteria": [
    {
      "name": "Accuracy",
      "weight": 30,
      "description": "Correctness of the response",
      "levels": [1, 2, 3, 4, 5]
    },
    {
      "name": "Clarity",
      "weight": 25,
      "description": "How clearly the response is communicated",
      "levels": [1, 2, 3, 4, 5]
    },
    {
      "name": "Completeness",
      "weight": 25,
      "description": "How thoroughly the response addresses the question",
      "levels": [1, 2, 3, 4, 5]
    },
    {
      "name": "Relevance",
      "weight": 20,
      "description": "How relevant the response is to the question",
      "levels": [1, 2, 3, 4, 5]
    }
  ]
}

Generate 3-6 criteria with weights that sum to 100."""


class RubricService:
    def __init__(self, groq_service: GroqService):
        self.groq = groq_service

    async def generate_rubric(self, task_description: str) -> dict:
        rubric = await self.groq.generate_json(
            system_prompt=SYSTEM_PROMPT_RUBRIC,
            user_prompt=f"Generate a rubric for this task:\n\n{task_description}",
        )
        is_valid, error = validate_rubric_structure(rubric)
        if not is_valid:
            logger.warning(f"Generated rubric validation failed: {error}, attempting repair")
            rubric = await self._repair_rubric(rubric, task_description)
        self._normalize_weights(rubric)
        return rubric

    async def _repair_rubric(self, invalid_rubric: dict, task: str) -> dict:
        prompt = (
            f"The following rubric is invalid: {json.dumps(invalid_rubric)}\n\n"
            f"Please generate a valid rubric for this task: {task}"
        )
        result = await self.groq.generate_json(
            system_prompt=SYSTEM_PROMPT_RUBRIC,
            user_prompt=prompt,
        )
        is_valid, _ = validate_rubric_structure(result)
        if is_valid:
            return result
        return {
            "criteria": [
                {
                    "name": "Accuracy",
                    "weight": 30,
                    "description": "Correctness of the response",
                    "levels": [1, 2, 3, 4, 5],
                },
                {
                    "name": "Clarity",
                    "weight": 25,
                    "description": "How clearly the response is communicated",
                    "levels": [1, 2, 3, 4, 5],
                },
                {
                    "name": "Completeness",
                    "weight": 25,
                    "description": "How thoroughly the response addresses the question",
                    "levels": [1, 2, 3, 4, 5],
                },
                {
                    "name": "Relevance",
                    "weight": 20,
                    "description": "How relevant the response is to the question",
                    "levels": [1, 2, 3, 4, 5],
                },
            ]
        }

    def _normalize_weights(self, rubric: dict):
        criteria = rubric.get("criteria", [])
        total = sum(c.get("weight", 0) for c in criteria)
        if total == 0:
            return
        if total != 100:
            for c in criteria:
                c["weight"] = round((c.get("weight", 0) / total) * 100, 1)
