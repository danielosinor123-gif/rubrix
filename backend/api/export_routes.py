import json
import logging
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from database import get_session, EvaluationModel
from services.export_service import ExportService
from typing import Any

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/export", tags=["Export"])


class ExportRequest(BaseModel):
    data: dict[str, Any]
    format: str = "json"
    title: str = "Export Report"


@router.post("/{format}")
async def export_data(
    format: str,
    req: ExportRequest,
):
    service = ExportService()
    try:
        if format == "json":
            content = service.export_json(req.data)
            return Response(
                content=content,
                media_type="application/json",
                headers={"Content-Disposition": "attachment; filename=export.json"},
            )
        elif format == "csv":
            if isinstance(req.data, dict):
                data_list = [req.data]
            else:
                data_list = req.data
            content = service.export_csv(data_list)
            return Response(
                content=content,
                media_type="text/csv",
                headers={"Content-Disposition": "attachment; filename=export.csv"},
            )
        elif format == "pdf":
            content = service.export_pdf(req.data, req.title)
            return Response(
                content=content,
                media_type="application/pdf",
                headers={"Content-Disposition": "attachment; filename=export.pdf"},
            )
        else:
            raise HTTPException(status_code=400, detail=f"Unsupported format: {format}")
    except Exception as e:
        logger.error(f"Export failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/evaluation/{eval_id}/{format}")
async def export_evaluation(
    eval_id: int,
    format: str,
    session: AsyncSession = Depends(get_session),
):
    result = await session.execute(
        select(EvaluationModel).where(EvaluationModel.id == eval_id)
    )
    ev = result.scalar_one_or_none()
    if not ev:
        raise HTTPException(status_code=404, detail="Evaluation not found")
    data = {
        "id": ev.id,
        "question": ev.question,
        "overall_score": ev.overall_score,
        "scores": ev.evaluation_data.get("scores", {}),
        "strengths": ev.evaluation_data.get("strengths", []),
        "weaknesses": ev.evaluation_data.get("weaknesses", []),
        "recommendations": ev.evaluation_data.get("recommendations", []),
        "created_at": ev.created_at.isoformat(),
    }
    service = ExportService()
    try:
        if format == "json":
            content = service.export_json(data)
            return Response(
                content=content,
                media_type="application/json",
                headers={
                    "Content-Disposition": f"attachment; filename=evaluation_{eval_id}.json"
                },
            )
        elif format == "csv":
            scores = data.pop("scores", {})
            flat = {"id": data["id"], "question": data["question"], "overall_score": data["overall_score"]}
            for criterion, score_info in scores.items():
                if isinstance(score_info, dict):
                    flat[f"{criterion}_score"] = score_info.get("score", "")
                    flat[f"{criterion}_reason"] = score_info.get("reason", "")
                else:
                    flat[f"{criterion}"] = score_info
            content = service.export_csv([flat])
            return Response(
                content=content,
                media_type="text/csv",
                headers={
                    "Content-Disposition": f"attachment; filename=evaluation_{eval_id}.csv"
                },
            )
        elif format == "pdf":
            content = service.export_pdf(data, f"Evaluation #{eval_id}")
            return Response(
                content=content,
                media_type="application/pdf",
                headers={
                    "Content-Disposition": f"attachment; filename=evaluation_{eval_id}.pdf"
                },
            )
        else:
            raise HTTPException(status_code=400, detail=f"Unsupported format: {format}")
    except Exception as e:
        logger.error(f"Export failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))
