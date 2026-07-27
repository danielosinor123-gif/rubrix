import pytest
from utils.validators import (
    validate_against_schema,
    validate_rubric_structure,
    validate_evaluation_result,
)


class TestValidateAgainstSchema:
    def test_valid(self):
        instance = {"name": "John", "age": 30}
        schema = {
            "type": "object",
            "properties": {
                "name": {"type": "string"},
                "age": {"type": "integer"},
            },
            "required": ["name"],
        }
        valid, errors = validate_against_schema(instance, schema)
        assert valid is True
        assert errors == []

    def test_invalid(self):
        instance = {"name": 123}
        schema = {
            "type": "object",
            "properties": {
                "name": {"type": "string"},
            },
            "required": ["name"],
        }
        valid, errors = validate_against_schema(instance, schema)
        assert valid is False
        assert len(errors) > 0


class TestValidateRubricStructure:
    def test_valid_rubric(self):
        rubric = {
            "criteria": [
                {"name": "Accuracy", "weight": 50},
                {"name": "Clarity", "weight": 50},
            ]
        }
        valid, error = validate_rubric_structure(rubric)
        assert valid is True
        assert error is None

    def test_missing_criteria(self):
        valid, error = validate_rubric_structure({})
        assert valid is False

    def test_empty_criteria(self):
        valid, error = validate_rubric_structure({"criteria": []})
        assert valid is False

    def test_missing_name(self):
        valid, error = validate_rubric_structure({"criteria": [{"weight": 100}]})
        assert valid is False


class TestValidateEvaluationResult:
    def test_valid(self):
        result = {
            "scores": {"accuracy": {"score": 4, "reason": "Good"}},
            "overall_score": 4.0,
        }
        valid, error = validate_evaluation_result(result)
        assert valid is True

    def test_missing_scores(self):
        valid, error = validate_evaluation_result({"overall_score": 4.0})
        assert valid is False

    def test_missing_overall_score(self):
        valid, error = validate_evaluation_result({"scores": {}})
        assert valid is False
