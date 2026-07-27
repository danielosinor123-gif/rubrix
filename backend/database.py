import logging
from datetime import datetime, timezone
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column
from sqlalchemy import String, Text, Float, JSON, DateTime, select
from config import settings

logger = logging.getLogger(__name__)

engine = create_async_engine(settings.database_url, echo=False)
async_session = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


class RubricModel(Base):
    __tablename__ = "rubrics"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(255))
    task_description: Mapped[str] = mapped_column(Text)
    rubric_data: Mapped[dict] = mapped_column(JSON)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=lambda: datetime.now(timezone.utc)
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )


class EvaluationModel(Base):
    __tablename__ = "evaluations"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    question: Mapped[str] = mapped_column(Text)
    reference_answer: Mapped[str] = mapped_column(Text)
    ai_answer: Mapped[str] = mapped_column(Text)
    rubric_id: Mapped[int | None] = mapped_column(nullable=True)
    rubric_data: Mapped[dict] = mapped_column(JSON)
    evaluation_data: Mapped[dict] = mapped_column(JSON)
    overall_score: Mapped[float] = mapped_column(Float)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=lambda: datetime.now(timezone.utc)
    )


class SchemaModel(Base):
    __tablename__ = "schemas"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    source_text: Mapped[str] = mapped_column(Text)
    schema_data: Mapped[dict] = mapped_column(JSON)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=lambda: datetime.now(timezone.utc)
    )


class HistoryModel(Base):
    __tablename__ = "history"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    action_type: Mapped[str] = mapped_column(String(50))
    input_data: Mapped[str] = mapped_column(Text)
    output_data: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=lambda: datetime.now(timezone.utc)
    )


async def init_db():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    logger.info("Database tables created")


async def get_session() -> AsyncSession:
    async with async_session() as session:
        yield session


async def save_rubric(session: AsyncSession, name: str, task: str, data: dict) -> int:
    rubric = RubricModel(name=name, task_description=task, rubric_data=data)
    session.add(rubric)
    await session.commit()
    await session.refresh(rubric)
    return rubric.id


async def save_evaluation(
    session: AsyncSession,
    question: str,
    reference_answer: str,
    ai_answer: str,
    rubric_id: int | None,
    rubric_data: dict,
    evaluation_data: dict,
    overall_score: float,
) -> int:
    eval_record = EvaluationModel(
        question=question,
        reference_answer=reference_answer,
        ai_answer=ai_answer,
        rubric_id=rubric_id,
        rubric_data=rubric_data,
        evaluation_data=evaluation_data,
        overall_score=overall_score,
    )
    session.add(eval_record)
    await session.commit()
    await session.refresh(eval_record)
    return eval_record.id


async def save_schema(session: AsyncSession, source: str, schema: dict) -> int:
    record = SchemaModel(source_text=source, schema_data=schema)
    session.add(record)
    await session.commit()
    await session.refresh(record)
    return record.id


async def save_history(session: AsyncSession, action: str, inp: str, out: str):
    record = HistoryModel(action_type=action, input_data=inp, output_data=out)
    session.add(record)
    await session.commit()
