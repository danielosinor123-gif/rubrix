# Rubrix

AI-powered platform for JSON processing, rubric generation, and AI response evaluation. Powered by Groq.

## Features

- **JSON Generator** - Convert unstructured text to structured JSON
- **JSON Validator** - Validate, format, minify JSON, and generate JSON Schemas
- **Rubric Builder** - Generate professional evaluation rubrics for any task
- **AI Evaluator** - Score AI responses consistently with detailed reasoning
- **Compare Models** - Compare GPT, Claude, Gemini, Llama and more
- **Export Reports** - Export evaluations in JSON, CSV, or PDF
- **File Upload** - Upload PDF, DOCX, TXT files for evaluation

## Tech Stack

### Backend
- Python + FastAPI
- Pydantic + SQLAlchemy
- Groq SDK
- SQLite + aiosqlite
- ReportLab (PDF export)

### Frontend
- React + TypeScript
- Vite + Tailwind CSS v4
- Lucide React (icons)
- React Hot Toast

## Project Structure

```
json-rubrics-expert/
├── backend/
│   ├── api/           # FastAPI route handlers
│   ├── services/      # Business logic (Groq, JSON, Rubric, Evaluator)
│   ├── models/        # Pydantic models
│   ├── utils/         # Validators, helpers, file parsers
│   ├── tests/         # Pytest unit tests
│   ├── app.py         # FastAPI application
│   ├── config.py      # Settings from .env
│   ├── database.py    # SQLAlchemy ORM models & session
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── pages/     # Page components
    │   ├── services/  # API client
    │   ├── types/     # TypeScript interfaces
    │   └── App.tsx    # Root component with sidebar
    ├── index.html
    └── package.json
```

## Quick Start

### Backend

```bash
cd backend

# Create .env from example
copy .env.example .env
# Edit .env to add your GROQ_API_KEY

# Install dependencies
pip install -r requirements.txt

# Run
python run.py
```

API docs available at http://localhost:8000/docs

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Run dev server
npm run dev
```

The frontend proxies `/api` requests to `localhost:8000`.

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/json/text-to-json` | Convert text to JSON |
| POST | `/api/json/validate` | Validate JSON string |
| POST | `/api/json/format` | Pretty-format JSON |
| POST | `/api/json/minify` | Minify JSON |
| POST | `/api/json/generate-schema` | Generate JSON Schema |
| POST | `/api/rubrics/generate` | Generate rubric from task description |
| GET | `/api/rubrics/` | List saved rubrics |
| POST | `/api/evaluate/` | Evaluate an AI response |
| POST | `/api/evaluate/compare` | Compare multiple AI responses |
| POST | `/api/evaluate/file` | Evaluate uploaded file |
| GET | `/api/evaluate/history` | Get evaluation history |
| GET | `/api/export/evaluation/{id}/{format}` | Export evaluation (json/csv/pdf) |

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `GROQ_API_KEY` | (required) | Groq API key |
| `DATABASE_URL` | `sqlite+aiosqlite:///./rubrics_expert.db` | Database URL |
| `LOG_LEVEL` | `INFO` | Logging level |
| `MODEL_NAME` | `llama-3.3-70b-versatile` | Default Groq model |

## Running Tests

```bash
cd backend
python -m pytest tests/ -v
```
