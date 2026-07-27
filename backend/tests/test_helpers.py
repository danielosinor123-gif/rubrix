import pytest
from utils.helpers import extract_json, format_json, minify_json, validate_json_string


class TestExtractJson:
    def test_extract_simple_json(self):
        result = extract_json('{"name": "John"}')
        assert result == {"name": "John"}

    def test_extract_from_code_block(self):
        result = extract_json('```json\n{"key": "value"}\n```')
        assert result == {"key": "value"}

    def test_extract_from_text(self):
        result = extract_json('Here is the data: {"a": 1} end')
        assert result == {"a": 1}

    def test_extract_array(self):
        result = extract_json('[1, 2, 3]')
        assert result == [1, 2, 3]

    def test_invalid_returns_none(self):
        result = extract_json("not json at all")
        assert result is None


class TestFormatJson:
    def test_format(self):
        assert format_json({"a": 1}) == '{\n  "a": 1\n}'

    def test_minify(self):
        assert minify_json({"a": 1, "b": 2}) == '{"a":1,"b":2}'


class TestValidateJsonString:
    def test_valid(self):
        valid, error, parsed = validate_json_string('{"x": 1}')
        assert valid is True
        assert error is None
        assert parsed == {"x": 1}

    def test_invalid(self):
        valid, error, parsed = validate_json_string("{bad}")
        assert valid is False
        assert error is not None
        assert parsed is None
