import json
import logging
from typing import Any
from services.groq_service import GroqService

logger = logging.getLogger(__name__)

SYSTEM_PROMPT_EVALUATE = """You are an expert AI response evaluator. Given a question, reference answer, AI answer, and rubric, you must evaluate the AI answer.

Rules:
- Return ONLY valid JSON
- Never include markdown formatting
- Never include explanations outside the JSON structure
- Be objective and fair in scoring

Output format:
{
  "scores": {
    "criterion_name": {
      "score": <number 1-5>,
      "reason": "<detailed explanation of this score>"
    }
  },
  "overall_score": <weighted average, number 1-5>,
  "strengths": ["<strength 1>", "<strength 2>"],
  "weaknesses": ["<weakness 1>", "<weakness 2>"],
  "recommendations": ["<recommendation 1>", "<recommendation 2>"]
}"""

SYSTEM_PROMPT_COMPARE = """You are an expert AI model comparison evaluator. Given a question, reference answer, and multiple AI responses, evaluate each response using the provided rubric.

Rules:
- Return ONLY valid JSON
- Never include markdown formatting
- Be objective and thorough

Evaluate each model response independently, then determine the overall winner.

Output format:
{
  "results": {
    "model_name": {
      "scores": { "criterion_name": { "score": <1-5>, "reason": "..." } },
      "overall_score": <float>,
      "strengths": ["..."],
      "weaknesses": ["..."],
      "recommendations": ["..."]
    }
  },
  "winner": "model_name",
  "winner_reasons": ["reason 1", "reason 2"],
  "ranking": ["model_name_1", "model_name_2", "..."]
}"""


class Evaluator:
    def __init__(self, groq_service: GroqService):
        self.groq = groq_service

    async def evaluate(
        self,
        question: str,
        reference_answer: str,
        ai_answer: str,
        rubric: dict,
    ) -> dict:
        rubric_str = json.dumps(rubric, indent=2)
        user_prompt = (
            f"Question: {question}\n\n"
            f"Reference Answer: {reference_answer}\n\n"
            f"AI Answer to Evaluate: {ai_answer}\n\n"
            f"Rubric: {rubric_str}\n\n"
            "Evaluate the AI answer against each criterion and return the scoring JSON."
        )
        result = await self.groq.generate_json(
            system_prompt=SYSTEM_PROMPT_EVALUATE,
            user_prompt=user_prompt,
        )
        result = self._ensure_scores_match_rubric(result, rubric)
        return result

    async def compare(
        self,
        question: str,
        reference_answer: str,
        responses: dict[str, str],
        rubric: dict,
    ) -> dict:
        responses_str = "\n\n".join(
            f"Model: {name}\nAnswer: {answer}" for name, answer in responses.items()
        )
        rubric_str = json.dumps(rubric, indent=2)
        user_prompt = (
            f"Question: {question}\n\n"
            f"Reference Answer: {reference_answer}\n\n"
            f"{responses_str}\n\n"
            f"Rubric: {rubric_str}\n\n"
            "Evaluate each model's response and determine the winner."
        )
        result = await self.groq.generate_json(
            system_prompt=SYSTEM_PROMPT_COMPARE,
            user_prompt=user_prompt,
        )
        return result

    def _ensure_scores_match_rubric(self, result: dict, rubric: dict) -> dict:
        criteria = {c["name"].lower(): c for c in rubric.get("criteria", [])}
        if "scores" in result:
            scores = {}
            for key, value in result["scores"].items():
                normalized_key = key.lower().replace("_", " ").replace("-", " ")
                match = None
                for cname in criteria:
                    if cname.lower().replace("_", " ").replace("-", " ") == normalized_key:
                        match = cname
                        break
                if not match:
                    match = key
                if isinstance(value, dict) and "score" in value:
                    scores[match] = value
                elif isinstance(value, (int, float)):
                    scores[match] = {"score": value, "reason": ""}
            result["scores"] = scores
        return result
