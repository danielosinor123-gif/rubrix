import json
import logging
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from pydantic import BaseModel
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from database import get_session, save_evaluation, EvaluationModel
from services.groq_service import GroqService
from services.evaluator import Evaluator
from utils.file_parsers import extract_text_from_file

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/evaluate", tags=["Evaluation"])


class EvaluateRequest(BaseModel):
    question: str
    reference_answer: str
    ai_answer: str
    rubric_id: Optional[int] = None
    rubric_data: Optional[dict] = None


class CompareRequest(BaseModel):
    question: str
    reference_answer: str
    responses: dict[str, str]
    rubric_id: Optional[int] = None
    rubric_data: Optional[dict] = None


def get_evaluator() -> Evaluator:
    groq = GroqService()
    return Evaluator(groq)


async def _resolve_rubric(
    rubric_id: int | None, rubric_data: dict | None, session: AsyncSession
) -> dict:
    if rubric_data:
        return rubric_data
    if rubric_id:
        from database import RubricModel

        result = await session.execute(
            select(RubricModel).where(RubricModel.id == rubric_id)
        )
        rubric = result.scalar_one_or_none()
        if not rubric:
            raise HTTPException(status_code=404, detail="Rubric not found")
        return rubric.rubric_data
    raise HTTPException(status_code=400, detail="Either rubric_id or rubric_data is required")


@router.post("/")
async def evaluate(
    req: EvaluateRequest,
    evaluator: Evaluator = Depends(get_evaluator),
    session: AsyncSession = Depends(get_session),
):
    try:
        rubric = await _resolve_rubric(req.rubric_id, req.rubric_data, session)
        result = await evaluator.evaluate(
            req.question, req.reference_answer, req.ai_answer, rubric
        )
        overall = result.get("overall_score", 0)
        eval_id = await save_evaluation(
            session,
            req.question,
            req.reference_answer,
            req.ai_answer,
            req.rubric_id,
            rubric,
            result,
            overall,
        )
        return {
            "success": True,
            "id": eval_id,
            "scores": result.get("scores", {}),
            "overall_score": overall,
            "strengths": result.get("strengths", []),
            "weaknesses": result.get("weaknesses", []),
            "recommendations": result.get("recommendations", []),
        }
    except Exception as e:
        logger.error(f"Evaluation failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/compare")
async def compare_models(
    req: CompareRequest,
    evaluator: Evaluator = Depends(get_evaluator),
    session: AsyncSession = Depends(get_session),
):
    try:
        rubric = await _resolve_rubric(req.rubric_id, req.rubric_data, session)
        result = await evaluator.compare(
            req.question, req.reference_answer, req.responses, rubric
        )
        return {
            "success": True,
            "results": result.get("results", {}),
            "winner": result.get("winner", ""),
            "winner_reasons": result.get("winner_reasons", []),
            "ranking": result.get("ranking", []),
        }
    except Exception as e:
        logger.error(f"Comparison failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/file")
async def evaluate_file(
    question: str = "",
    reference_answer: str = "",
    rubric_id: Optional[int] = None,
    file: UploadFile = File(...),
    evaluator: Evaluator = Depends(get_evaluator),
    session: AsyncSession = Depends(get_session),
):
    try:
        content = await file.read()
        ai_answer = extract_text_from_file(content, file.filename)
        rubric = await _resolve_rubric(rubric_id, None, session)
        result = await evaluator.evaluate(
            question, reference_answer, ai_answer, rubric
        )
        overall = result.get("overall_score", 0)
        eval_id = await save_evaluation(
            session,
            question,
            reference_answer,
            ai_answer,
            rubric_id,
            rubric,
            result,
            overall,
        )
        return {
            "success": True,
            "id": eval_id,
            "filename": file.filename,
            "extracted_text": ai_answer[:500] + ("..." if len(ai_answer) > 500 else ""),
            "scores": result.get("scores", {}),
            "overall_score": overall,
            "strengths": result.get("strengths", []),
            "weaknesses": result.get("weaknesses", []),
            "recommendations": result.get("recommendations", []),
        }
    except Exception as e:
        logger.error(f"File evaluation failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/history")
async def get_history(session: AsyncSession = Depends(get_session)):
    result = await session.execute(
        select(EvaluationModel).order_by(EvaluationModel.created_at.desc()).limit(50)
    )
    evals = result.scalars().all()
    return [
        {
            "id": e.id,
            "question": e.question[:100],
            "overall_score": e.overall_score,
            "created_at": e.created_at.isoformat(),
        }
        for e in evals
    ]


@router.get("/history/{eval_id}")
async def get_evaluation(eval_id: int, session: AsyncSession = Depends(get_session)):
    result = await session.execute(
        select(EvaluationModel).where(EvaluationModel.id == eval_id)
    )
    ev = result.scalar_one_or_none()
    if not ev:
        raise HTTPException(status_code=404, detail="Evaluation not found")
    return {
        "id": ev.id,
        "question": ev.question,
        "reference_answer": ev.reference_answer,
        "ai_answer": ev.ai_answer,
        "rubric": ev.rubric_data,
        "evaluation": ev.evaluation_data,
        "overall_score": ev.overall_score,
        "created_at": ev.created_at.isoformat(),
    }
