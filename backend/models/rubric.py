from pydantic import BaseModel, Field
from typing import List, Optional


class CriterionLevel(BaseModel):
    score: int
    description: str


class Criterion(BaseModel):
    name: str
    weight: float = Field(ge=0, le=100)
    description: Optional[str] = None
    levels: Optional[List[int]] = None
    level_descriptions: Optional[List[CriterionLevel]] = None


class RubricGenerateRequest(BaseModel):
    task_description: str
    name: Optional[str] = None


class RubricGenerateResponse(BaseModel):
    id: Optional[int] = None
    name: str
    task_description: str
    criteria: List[Criterion]
    raw: Optional[dict] = None


class RubricListResponse(BaseModel):
    id: int
    name: str
    task_description: str
    created_at: str
