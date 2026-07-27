import io
import logging
from typing import Optional

logger = logging.getLogger(__name__)


def extract_text_from_file(content: bytes, filename: str) -> str:
    ext = filename.lower().split(".")[-1] if "." in filename else ""
    try:
        if ext == "txt":
            return content.decode("utf-8", errors="replace")
        elif ext == "pdf":
            return _extract_from_pdf(content)
        elif ext == "docx":
            return _extract_from_docx(content)
        else:
            return content.decode("utf-8", errors="replace")
    except Exception as e:
        logger.error(f"File extraction error for {filename}: {e}")
        return f"[Error extracting text from {filename}: {e}]"


def _extract_from_pdf(content: bytes) -> str:
    try:
        from PyPDF2 import PdfReader

        reader = PdfReader(io.BytesIO(content))
        texts = []
        for page in reader.pages:
            page_text = page.extract_text()
            if page_text:
                texts.append(page_text)
        return "\n".join(texts)
    except ImportError:
        return "[PDF extraction requires PyPDF2: pip install PyPDF2]"


def _extract_from_docx(content: bytes) -> str:
    try:
        from docx import Document

        doc = Document(io.BytesIO(content))
        return "\n".join(p.text for p in doc.paragraphs)
    except ImportError:
        return "[DOCX extraction requires python-docx: pip install python-docx]"
