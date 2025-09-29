# Avatar Interview Assistant — Backend

This repository contains the **backend** for the Avatar Interview Assistant: a FastAPI service that stores user/resume data, generates interview content via agents, hosts proctoring event ingestion & evaluation, and interfaces with LLMs and Azure services.

## Quick overview

- REST API built with **FastAPI**.
- Stores data in **Azure Cosmos DB** (or a Cosmos-compatible endpoint).
- Integrates LLMs (OpenAI / Azure OpenAI) for agent responses and optional proctoring analysis.
- Proctoring endpoint receives anonymized events (no raw video by default) and evaluates/escalates sessions.
- Avatar uses Azure Speech / Avatar; backend coordinates tokens and persistence.


## Key features

- Company research agent (company profile & ideal talent)
- Interview question generator
- Resume processing (PDF/DOCX)
- Response recording storage
- Proctoring ingestion + heuristic/LLM-based escalation
- Evaluation agent to produce final candidate feedback


## Requirements

- Python 3.8+
- Access to Azure services (recommended):
  - Azure Cosmos DB (or Cosmos-compatible endpoint)
  - Azure Speech Service (if using Avatar)
  - Azure OpenAI / OpenAI API key (for LLMs) — optional but recommended for richer proctoring analysis
- Development tools: `pip`, `uvicorn`


## Environment variables

Create a `.env` in the **backend** folder (`backend/.env`) with:

```bash
# LLM / OpenAI (either OpenAI or Azure OpenAI)
OPENAI_API_KEY=sk_...                 # Or Azure OpenAI key

# Cosmos DB (required for persistence)
AZURE_COSMOS_ENDPOINT=https://...
AZURE_COSMOS_KEY=...
AZURE_COSMOS_DATABASE=InterviewDB    # optional, used by cosmos_client.py

# Azure Speech (optional, for avatar)
AZURE_SPEECH_KEY=...
AZURE_SPEECH_REGION=...

# Misc (if used)
PERPLEXITY_ENDPOINT=...
PERPLEXITY_API_KEY=...
PERPLEXITY_DEPLOYMENT=...
```


## Installation (local)

```
cd backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
# create backend/.env (see above)
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

```


## Docker

### Build & run (single service)

```
# from project root (docker-compose available)
docker build -t interview-assistant-backend ./backend
docker run --env-file backend/.env -p 8000:8000 interview-assistant-backend

```

### Using docker-compose (recommended dev flow)
- docker-compose.yml at project root will bring up backend and frontend. 
- When containers run in the same network the frontend should use http://backend:8000 as API host (not localhost) — see notes in root README.



## API (important endpoints)

### User & Resume

- POST /api/users/create — create a user

- GET /api/users/{user_id} — get user

- PUT /api/users/{user_id} — update user

- DELETE /api/users/{user_id} — delete user

- POST /api/resumes/{user_id}/upload — upload resume file (pdf/docx)

- POST /api/resumes/{user_id}/create — save manual resume text

- GET /api/resumes/{user_id} — retrieve latest resume


### Interviews / Questions / Responses / Evaluations

- POST /api/interviews/research — run company research (company + job)

- POST /api/interviews/generate-questions — generate interview questions

- GET /api/interviews/questions/{user_id} — fetch questions for user

- POST /api/interviews/save-response — save a response to a question

- POST /api/evaluations/generate — generate interview evaluation

- GET /api/evaluations/{user_id} — get latest evaluation


### Proctoring

- POST /api/proctoring/events — ingest a proctoring event (client sends structured events)
 
    - Example payload:

    ```
    {
      "userId": "user_123",
      "interviewId": "interview_user_123",
      "eventType": "multiple_faces",
      "timestamp": "2025-09-27T12:00:00Z",
      "metadata": { "count": 2, "score": 0.92 }
    }
    ```
- GET /api/proctoring/events/{user_id} — fetch past proctoring events for a user


## Proctoring / LLM behavior

- Incoming events are persisted to ProctoringEvents container.

- ProctoringService.evaluate_event(...) computes a heuristic score, optionally calls openai_service.analyze_events_with_llm(...) for a richer analysis, and returns action: "none" or "escalate".

- If escalate, the frontend pauses the interview and displays the flagged reason & score.


## Tests

- A small test suite is included (mocking Cosmos and LLM). Run tests from backend root (after installing pytest and test deps):

```
cd backend
pytest tests/

```

- Files:
  - tests/test_proctoring_service.py
  - tests/test_proctoring_api.py


## Development notes & tips

- Model & proctoring thresholds live in app/services/proctoring_service.py and app/services/openai_service.py.

- New repository for proctoring: app/db/repositories/proctoring_event_repository.py.

- If running locally without Azure Cosmos DB, you can mock the repository in tests. For full functionality use an Azure Cosmos DB.

- Log proctoring inputs/outputs for audit; avoid storing raw video.



# Structure

```
backend/
├── app/
│   ├── api/
│   │   ├── __init__.py
│   │   ├── routes/
│   │   │    ├── users.py
│   │   │    ├── resumes.py
│   │   │    ├── interviews.py
│   │   │    ├── evaluations.py
│   │   │    └── proctoring.py                
│   │   ├── dependencies.py
│   │   └── middleware.py
│   ├── agents/
│   │   ├── company_research_agent.py
│   │   ├── interview_question_agent.py
│   │   └── evaluation_agent.py
│   ├── core/
│   │   ├── __init__.py
│   │   ├── config.py
│   │   ├── exceptions.py
│   │   └── security.py
│   ├── db/
│   │   ├── cosmos_client.py
│   │   └── repositories/
│   │       ├── user_repository.py
│   │       ├── resume_repository.py
│   │       ├── talent_repository.py
│   │       ├── question_repository.py
│   │       ├── response_repository.py
│   │       ├── evaluation_repository.py
│   │       └── proctoring_event_repository.py   
│   ├── models/
│   │   ├── __init__.py
│   │   ├── evaluation.py
│   │   ├── proctoring_models.py
│   │   ├── questions.py
│   │   ├── response.py
│   │   ├── resume.py
│   │   ├── talent.py
│   │   ├── user.py
│   ├── services/
│   │   ├──__init__.py
│   │   ├── openai_service.py   
│   │   ├── proctoring_service.py                  
│   │   └── resume_processor.py
│   ├── utils/
│   │   ├── __init__.py
│   │   ├── helpers.py
│   └── main.py
├── alembic.ini
├── Dockerfile
├── README.md
├── requirements.txt
```