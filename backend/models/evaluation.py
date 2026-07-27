from pydantic import BaseModel, Field
from typing import List, Optional, Any


class ScoreDetail(BaseModel):
    score: float = Field(ge=0, le=5)
    reason: str


class EvaluationRequest(BaseModel):
    question: str
    reference_answer: str
    ai_answer: str
    rubric_id: Optional[int] = None
    rubric_data: Optional[dict] = None


class EvaluationResponse(BaseModel):
    scores: dict[str, ScoreDetail]
    overall_score: float
    strengths: List[str]
    weaknesses: List[str]
    recommendations: List[str]


class CompareRequest(BaseModel):
    question: str
    reference_answer: str
    rubric_id: Optional[int] = None
    rubric_data: Optional[dict] = None
    responses: dict[str, str]


class CompareResponse(BaseModel):
    results: dict[str, EvaluationResponse]
    winner: str
    winner_reasons: List[str]
    ranking: List[str]
