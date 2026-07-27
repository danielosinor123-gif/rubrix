import json
import logging
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from database import get_session, save_rubric, RubricModel
from services.groq_service import GroqService
from services.rubric_service import RubricService

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/rubrics", tags=["Rubrics"])


class GenerateRubricRequest(BaseModel):
    task_description: str
    name: str = "Untitled Rubric"


class SaveRubricRequest(BaseModel):
    name: str
    task_description: str
    rubric_data: dict


def get_rubric_service() -> RubricService:
    groq = GroqService()
    return RubricService(groq)


@router.post("/generate")
async def generate_rubric(
    req: GenerateRubricRequest,
    service: RubricService = Depends(get_rubric_service),
    session: AsyncSession = Depends(get_session),
):
    try:
        rubric = await service.generate_rubric(req.task_description)
        rubric_id = await save_rubric(session, req.name, req.task_description, rubric)
        return {
            "success": True,
            "id": rubric_id,
            "name": req.name,
            "task_description": req.task_description,
            "criteria": rubric.get("criteria", []),
        }
    except Exception as e:
        logger.error(f"Rubric generation failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/")
async def list_rubrics(session: AsyncSession = Depends(get_session)):
    result = await session.execute(
        select(RubricModel).order_by(RubricModel.created_at.desc())
    )
    rubrics = result.scalars().all()
    return [
        {
            "id": r.id,
            "name": r.name,
            "task_description": r.task_description,
            "created_at": r.created_at.isoformat(),
        }
        for r in rubrics
    ]


@router.get("/{rubric_id}")
async def get_rubric(rubric_id: int, session: AsyncSession = Depends(get_session)):
    result = await session.execute(
        select(RubricModel).where(RubricModel.id == rubric_id)
    )
    rubric = result.scalar_one_or_none()
    if not rubric:
        raise HTTPException(status_code=404, detail="Rubric not found")
    return {
        "id": rubric.id,
        "name": rubric.name,
        "task_description": rubric.task_description,
        "criteria": rubric.rubric_data.get("criteria", []),
        "created_at": rubric.created_at.isoformat(),
    }


@router.post("/save")
async def save_rubric_endpoint(
    req: SaveRubricRequest,
    session: AsyncSession = Depends(get_session),
):
    rubric_id = await save_rubric(session, req.name, req.task_description, req.rubric_data)
    return {"success": True, "id": rubric_id}


@router.delete("/{rubric_id}")
async def delete_rubric(rubric_id: int, session: AsyncSession = Depends(get_session)):
    result = await session.execute(
        select(RubricModel).where(RubricModel.id == rubric_id)
    )
    rubric = result.scalar_one_or_none()
    if not rubric:
        raise HTTPException(status_code=404, detail="Rubric not found")
    await session.delete(rubric)
    await session.commit()
    return {"success": True, "message": "Rubric deleted"}
