import logging
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from database import get_session, save_history, save_schema
from services.groq_service import GroqService
from services.json_service import JsonService
from services.schema_generator import SchemaGeneratorService

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/json", tags=["JSON Operations"])


class TextToJsonRequest(BaseModel):
    text: str


class ValidateJsonRequest(BaseModel):
    content: str


class SchemaRequest(BaseModel):
    content: str
    source_type: str = "json"


def get_json_service() -> JsonService:
    groq = GroqService()
    return JsonService(groq)


def get_schema_service() -> SchemaGeneratorService:
    groq = GroqService()
    return SchemaGeneratorService(groq)


@router.post("/text-to-json")
async def text_to_json(
    req: TextToJsonRequest,
    service: JsonService = Depends(get_json_service),
    session: AsyncSession = Depends(get_session),
):
    try:
        result = await service.text_to_json(req.text)
        await save_history(session, "text_to_json", req.text, str(result))
        return {"success": True, "data": result}
    except Exception as e:
        logger.error(f"Text to JSON failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/validate")
async def validate_json(
    req: ValidateJsonRequest,
    service: JsonService = Depends(get_json_service),
    session: AsyncSession = Depends(get_session),
):
    result = service.validate_json(req.content)
    await save_history(session, "validate_json", req.content, str(result))
    return result


@router.post("/format")
async def format_json_endpoint(
    req: ValidateJsonRequest,
    service: JsonService = Depends(get_json_service),
):
    return service.pretty_format(req.content)


@router.post("/minify")
async def minify_json_endpoint(
    req: ValidateJsonRequest,
    service: JsonService = Depends(get_json_service),
):
    return service.minify(req.content)


@router.post("/generate-schema")
async def generate_schema(
    req: SchemaRequest,
    service: JsonService = Depends(get_json_service),
    schema_service: SchemaGeneratorService = Depends(get_schema_service),
    session: AsyncSession = Depends(get_session),
):
    try:
        if req.source_type == "text":
            schema = await schema_service.generate_from_text(req.content)
        else:
            schema = await service.generate_schema(req.content)
        await save_schema(session, req.content, schema)
        return {"success": True, "schema": schema}
    except Exception as e:
        logger.error(f"Schema generation failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))
