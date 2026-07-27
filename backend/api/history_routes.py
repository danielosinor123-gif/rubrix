import logging
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from database import get_session, HistoryModel

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/history", tags=["History"])


@router.get("/")
async def get_history(session: AsyncSession = Depends(get_session)):
    result = await session.execute(
        select(HistoryModel).order_by(HistoryModel.created_at.desc()).limit(100)
    )
    records = result.scalars().all()
    return [
        {
            "id": r.id,
            "action_type": r.action_type,
            "input_preview": r.input_data[:200] if r.input_data else "",
            "output_preview": r.output_data[:200] if r.output_data else "",
            "created_at": r.created_at.isoformat(),
        }
        for r in records
    ]
