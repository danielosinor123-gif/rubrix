import csv
import json
import io
import logging
from typing import Any

logger = logging.getLogger(__name__)


class ExportService:
    @staticmethod
    def export_json(data: Any) -> str:
        return json.dumps(data, indent=2, ensure_ascii=False)

    @staticmethod
    def export_csv(data: list[dict]) -> str:
        if not data:
            return ""
        output = io.StringIO()
        writer = csv.DictWriter(output, fieldnames=data[0].keys())
        writer.writeheader()
        writer.writerows(data)
        return output.getvalue()

    @staticmethod
    def export_pdf(data: dict, title: str = "Evaluation Report") -> bytes:
        try:
            from reportlab.lib.pagesizes import letter
            from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table
            from reportlab.lib.styles import getSampleStyleSheet

            buffer = io.BytesIO()
            doc = SimpleDocTemplate(buffer, pagesize=letter)
            styles = getSampleStyleSheet()
            elements = []

            elements.append(Paragraph(title, styles["Title"]))
            elements.append(Spacer(1, 12))

            for key, value in data.items():
                if isinstance(value, (dict, list)):
                    elements.append(Paragraph(f"<b>{key}:</b>", styles["Heading2"]))
                    elements.append(
                        Paragraph(
                            json.dumps(value, indent=2).replace("\n", "<br/>"),
                            styles["Code"],
                        )
                    )
                else:
                    elements.append(
                        Paragraph(f"<b>{key}:</b> {value}", styles["Normal"])
                    )
                elements.append(Spacer(1, 6))

            doc.build(elements)
            return buffer.getvalue()
        except ImportError:
            msg = "PDF export requires reportlab: pip install reportlab"
            logger.error(msg)
            raise ImportError(msg)
