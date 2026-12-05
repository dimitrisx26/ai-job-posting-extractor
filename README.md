# AI Job Posting Extractor

![Python](https://img.shields.io/badge/Python-3.14-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.165%2B-009688?logo=fastapi&logoColor=white)
![Angular](https://img.shields.io/badge/Angular-22-DD0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)

A full-stack messy-text-to-typed-form extractor built with **FastAPI**, **Pydantic v2**, the **OpenAI Responses API**, and **Angular 22 (Signals + Signal Forms)**. Extracts structured job posting fields directly via native Structured Outputs, preserves missing values as `null` instead of hallucinating, and highlights missing required vs. optional fields in the UI for human review.

## Engineering Highlights

- **Native Structured Outputs (`POST /api/extract`)**
  - Uses `OpenAI.responses.parse` (`gpt-4o-mini`) with `text_format=JobPosting` (`ConfigDict(extra="forbid")`), enforcing the Pydantic v2 schema natively without regex or Markdown-fence parsing.
  - Combines `str | None = Field(default=None, description=...)` with few-shot `null` examples so absent fields return `null` instead of guessed values.
- **Explicit 1-Retry & HTTP 422 Handling**
  - Disables SDK-level retries (`max_retries=0`) and runs a deterministic 2-attempt loop catching `APIConnectionError`, `RateLimitError`, `InternalServerError`, `APIResponseValidationError`, and `ValidationError`.
  - Returns `HTTP 422` if extraction still fails or produces `output_parsed is None` after one retry.
- **Typed Angular 22 Signals & Signal Forms UI**
  - Encapsulates `POST /api/extract` in `JobPostingService` (`HttpClient`) using a dev proxy (`proxy.conf.json` -> `http://127.0.0.1:8000`) and manages loading, error, and saved state with `signal()`.
  - Populates an `@angular/forms/signals` form (`form`, `FormField`, `FormRoot`) and calls `markAsTouched()` after extraction so missing required fields (`Job Title`, `Company Name`) show red validation errors and disable **Save**, while missing optional fields (`Location`, `Employment Type`, `Salary`) show an amber `Not found` review hint.

## API Contract

`POST /api/extract` accepts `{"job_posting": "<raw text>"}` and returns:

| Field | Type | Required in UI | Description |
| --- | --- | --- | --- |
| `job_title` | `string \| null` | Yes | Title of the job posting, or `null` |
| `company_name` | `string \| null` | Yes | Company offering the job, or `null` |
| `location` | `string \| null` | No | Job location (e.g. city or `remote`), or `null` |
| `employment_type` | `string \| null` | No | Employment type (e.g. `full-time`, `part-time`), or `null` |
| `salary` | `string \| null` | No | Salary range or pay rate, or `null` |

On unrecoverable extraction or validation failures, the endpoint responds with `HTTP 422` and `{"detail": "..."}`.

## Tech Stack

- **Backend:** Python 3.14, FastAPI, Pydantic v2, OpenAI Python SDK (`responses.parse`), `python-dotenv`, `uv`
- **Frontend:** Angular 22, TypeScript 6.0, Angular Signals, Angular Signal Forms (`@angular/forms/signals`), `HttpClient`, Vitest

## Getting Started

### 1. Backend (FastAPI)

```bash
cd backend
uv sync
```

Create `backend/.env` with your OpenAI key:

```env
OPENAI_API_KEY=your_openai_api_key_here
```

Start the API server (`http://localhost:8000`):

```bash
uv run fastapi dev src/main.py
```

### 2. Frontend (Angular)

```bash
cd frontend
npm install
npm start
```

Open `http://localhost:4200/` in your browser.

Run frontend unit tests:

```bash
cd frontend
npm test
```

## Project Structure

```text
ai-job-posting-extractor/
├── backend/
│   ├── pyproject.toml
│   └── src/
│       └── main.py                  # FastAPI app, Pydantic schema, Structured Outputs + retry
└── frontend/
    ├── proxy.conf.json              # Dev proxy forwarding /api/extract to :8000
    └── src/
        ├── styles.css               # Global base styles
        └── app/
            ├── job-posting-service.ts       # HttpClient service for POST /api/extract
            ├── job-posting-service.spec.ts  # Service unit test
            ├── app.ts                       # Signals, Signal Form, extraction flow
            ├── app.html                     # Two-column extractor & review form template
            ├── app.css                      # Accessible form, error, and warning styles
            └── app.spec.ts                  # Component unit tests
```
