import json
import logging
from typing import Any
from jsonschema import validate, ValidationError as SchemaValidationError

logger = logging.getLogger(__name__)


def validate_against_schema(instance: Any, schema: dict) -> tuple[bool, list[str]]:
    errors = []
    try:
        validate(instance, schema)
        return True, []
    except SchemaValidationError as e:
        errors.append(e.message)
        return False, errors
    except Exception as e:
        errors.append(str(e))
        return False, errors


def validate_rubric_structure(data: dict) -> tuple[bool, str | None]:
    if not isinstance(data, dict):
        return False, "Rubric must be a JSON object"
    criteria = data.get("criteria")
    if not isinstance(criteria, list) or len(criteria) == 0:
        return False, "Rubric must contain a non-empty 'criteria' array"
    for i, criterion in enumerate(criteria):
        if not isinstance(criterion, dict):
            return False, f"Criterion {i} must be an object"
        if "name" not in criterion:
            return False, f"Criterion {i} is missing 'name'"
        if "weight" in criterion:
            try:
                float(criterion["weight"])
            except (ValueError, TypeError):
                return False, f"Criterion {i} has invalid 'weight'"
    return True, None


def validate_evaluation_result(data: dict) -> tuple[bool, str | None]:
    if not isinstance(data, dict):
        return False, "Evaluation result must be a JSON object"
    if "scores" not in data:
        return False, "Evaluation result must contain 'scores'"
    if "overall_score" not in data:
        return False, "Evaluation result must contain 'overall_score'"
    return True, None
