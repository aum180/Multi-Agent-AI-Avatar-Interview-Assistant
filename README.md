# Multi-agent AI Avatar Interview Assistant

An interview preparation application built with a multi-agent system leveraging Azure services and Semantic Kernel framework.


## Project Overview

This project analyzes users' resumes and researches the target company's values to generate tailored interview questions. It then simulates a realistic interview environment through an avatar interface. During the interview the system runs local proctoring to detect integrity issues. After the interview, the system analyzes user responses and provides comprehensive feedback and improvement suggestions.

## Key Features

- **Resume Input**: Users can input their entire resume in a seamless markdown-supported interface
- **Company Research Agent**: Automatically researches and analyzes the target company's culture, values, and interview patterns using the configured LLM.
- **Personalized Question Generator**: Creates customized interview questions by combining resume details with company research results
- **Avatar Interviewer**: Delivers a realistic interview experience through Azure AI Avatar with synchronized speech and facial expressions
- **Response Capture**: Voice/text responses recorded and stored.
- **Interview Evaluation Agent**: Provides detailed feedback on user responses with strengths, weaknesses, and improvement suggestions in markdown format
- **Proctoring & Integrity**: Real-time local detection (faces, gaze, phones, screen sharing, loud audio) and server-side scoring/escalation with LLM audit support.
- **Result Export**: Enables downloading of interview results as formatted text files


## Technology Stack


### Backend

- **FastAPI**: High-performance Python framework for building APIs
- **Azure Cosmos DB**: NoSQL database for storing user data, resumes, and interview results
- **OpenAI / Azure OpenAI** — LLM analysis for agents and optional proctoring analysis
- **Azure Speech Service**: Powers the avatar's speech synthesis capabilities
- **Azure AI Avatar**: Creates the visual interviewer with synchronized lip movements
- **Semantic Kernel**: Microsoft's framework for AI orchestration and agent communication

### Frontend

- **React**: JavaScript library for building the user interface
- **React Router**: Handles navigation between different components
- **face-api.js & tensorflow/coco-ssd** — Client-side face + object detection
- **Web Audio API** — Audio level detection
- **React Markdown**: Renders markdown content for resume input and evaluation results
- **Azure Cognitive Services Speech SDK**: Connects to Azure services for avatar interaction


## Installation and Setup

### Prerequisites

- Python 3.8 or higher
- Node.js 14 or higher
- Docker & Docker Compose (recommended for easy local setup)
- Azure account with required services configured:
  - Azure OpenAI or Perplexity API keys
  - Azure Cosmos DB instance for production
  - Azure Speech Service subscription
  - Azure AI Avatar service access


## Environment variables

- Create .env files in the suggested locations:

- Backend .env (place in /backend directory)

```
OPENAI_API_KEY=your_openai_api_key
AZURE_COSMOS_ENDPOINT=your_cosmos_db_endpoint
AZURE_COSMOS_KEY=your_cosmos_db_key
COSMOS_DB_DATABASE=your_database_name

AZURE_SPEECH_KEY=your_speech_key
AZURE_SPEECH_REGION=your_speech_region

# Optional runtime flags
API_KEY_ENABLED=false
API_KEY=your_api_key

```

- Frontend .env (place in /frontend directory)

```
REACT_APP_API_URL=http://localhost:8000          # local dev
REACT_APP_SPEECH_KEY=your_speech_key
REACT_APP_SPEECH_REGION=your_speech_region

```

- Note about Docker: when running with Docker Compose, inside the frontend container the backend is reachable at http://backend:8000 (use that in docker-compose.yml if you run both services in containers). Locally (without Docker) use http://localhost:8000.


## Frontend: models for face-api.js

- Place the face-api model files in frontend/public/models/ and ensure filenames match what face-api expects (e.g., tiny_face_detector_model-weights_manifest.json, tiny_face_detector_model-shard1.bin, face_landmark_68_model-weights_manifest.json, face_landmark_68_model-shard1.bin, etc.). 
- The app loads models from /models (i.e. served at http://<host>/models/...).


## Quick start — Development (local)

### Backend (local, non-Docker)

1. cd backend

2. python -m venv venv && source venv/bin/activate (Windows: venv\Scripts\activate)

3. pip install -r requirements.txt

4. Copy .env into backend folder and set keys

5. Run: uvicorn app.main:app --reload --host 0.0.0.0 --port 8000


### Frontend (local)

1. cd frontend

2. npm install

3. Place face-api models into public/models/ if using model-based detection

4. Copy .env into frontend folder and set keys

5. Start: npm start (opens dev server, usually at http://localhost:3000)


### Using Docker Compose (recommended for parity)

1. Place backend .env values into a root .env or set in your environment (docker-compose reads envs).

2. docker compose up --build

3. Frontend will be available at http://localhost (port 80 mapped); backend at http://localhost:8000.


**Why not use localhost in container-to-container communication?**
Inside Docker Compose, services communicate over the Docker network using service names (e.g. backend), so http://backend:8000 is the correct address from the frontend container. localhost inside a container refers to that container, not your host machine.


## API (selected endpoints)

- POST /api/users/create — create user

- GET /api/users/{user_id} — fetch user

- POST /api/resumes/{user_id}/upload — upload resume file

- POST /api/interviews/research — run company research

- POST /api/interviews/generate-questions — generate questions

- GET /api/interviews/questions/{user_id} — get last generated questions

- POST /api/interviews/save-response — save question/answer

- POST /api/evaluations/generate — generate evaluation (calls EvaluationAgent)

- GET /api/evaluations/{user_id} — get last evaluation

- Proctoring

   - POST /api/proctoring/events — receive a proctoring event from client; server saves and evaluates (may return action: escalate)

   - GET /api/proctoring/events/{user_id} — fetch proctoring events for a user


## Proctoring flow (high level)

1. Client-side proctoring module analyzes camera + mic locally and emits structured events (e.g., multiple_faces, no_face_detected, gaze_away, phone_detected, audio_noise_loud, screen_share, permission_denied).

2. Client posts events to POST /api/proctoring/events.

3. ProctoringService saves the event to Cosmos via ProctoringEventRepository, fetches recent events, computes a heuristic score and (optionally) calls OpenAI/Azure OpenAI via openai_service.analyze_events_with_llm.

4. If combined score exceeds the escalation threshold, the API returns action: escalate. Frontend pauses/terminates interview and shows a review banner.


## Docker notes

- Frontend Dockerfile builds the React app and serves it with nginx. During build npm run build uses the package.json scripts.

- Backend Dockerfile packages the Python app and runs uvicorn.

- docker-compose.yml builds both services and creates a Docker network so the frontend can call the backend using the service name backend (i.e., http://backend:8000).



# Project Structure

```
AI-AGENT-AVATAR-INTERVIEW-ASSISTANT/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── routes/
│   │   │   │    ├── users.py
│   │   │   │    ├── resumes.py
│   │   │   │    ├── interviews.py
│   │   │   │    ├── evaluations.py
│   │   │   │    └── proctoring.py                
│   │   │   ├── dependencies.py
│   │   │   └── middleware.py
│   │   ├── agents/
│   │   │   ├── company_research_agent.py
│   │   │   ├── interview_question_agent.py
│   │   │   └── evaluation_agent.py
│   │   ├── core/
│   │   │   ├── __init__.py
│   │   │   ├── config.py
│   │   │   ├── exceptions.py
│   │   │   └── security.py
│   │   ├── db/
│   │   │   ├── cosmos_client.py
│   │   │   └── repositories/
│   │   │       ├── user_repository.py
│   │   │       ├── resume_repository.py
│   │   │       ├── talent_repository.py
│   │   │       ├── question_repository.py
│   │   │       ├── response_repository.py
│   │   │       ├── evaluation_repository.py
│   │   │       └── proctoring_event_repository.py   
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   ├── evaluation.py
│   │   │   ├── proctoring_models.py
│   │   │   ├── questions.py
│   │   │   ├── response.py
│   │   │   ├── resume.py
│   │   │   ├── talent.py
│   │   │   ├── user.py
│   │   ├── services/
│   │   │   ├──__init__.py
│   │   │   ├── openai_service.py   
│   │   │   ├── proctoring_service.py                  
│   │   │   └── resume_processor.py
│   │   ├── utils/
│   │   │   ├── __init__.py
│   │   │   ├── helpers.py
│   │   └── main.py
│   ├── alembic.ini
│   ├── Dockerfile
│   ├── README.md
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   │   ├── index.html
│   │   └── assets/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Avatar/
│   │   │   │   └── AvatarComponent.js
│   │   │   ├── Interview/
│   │   │   │   ├── InterviewQuestions.js
│   │   │   │   ├── ResponseRecorder.js
│   │   │   │   └── Timer.js
│   │   │   ├── Resume/
│   │   │   │   ├── ResumeUploader.js
│   │   │   │   └── ResumeAnalysis.js
│   │   │   ├── Results/
│   │   │   │   ├── EvaluationSummary.js
│   │   │   │   └── ImprovementSuggestions.js
│   │   │   ├── common/
│   │   │   │   ├── ConsentModal.js
│   │   │   │   ├── Header.js
│   │   │   │   ├── Footer.js
│   │   │   │   └── LoadingIndicator.js
│   │   │   ├── Proctoring/
│   │   │   │   ├── AudioMonitor.js
│   │   │   │   ├── DeviceDetection.js
│   │   │   │   ├── EyeTracking.js
│   │   │   │   ├── PreInterviewCheck.js
│   │   │   │   ├── Proctoring.js
│   │   │   │   ├── ProctoringControl.js
│   │   │   │   └── ScreenShareCheck.js
│   │   ├── contexts/
│   │   │   ├── AuthContext.js
│   │   │   └── InterviewContext.js
│   │   ├── hooks/
│   │   │   ├── useSpeechRecognition.js
│   │   │   └── useTimer.js
│   │   ├── pages/
│   │   │   ├── HomePage.js
│   │   │   ├── ProfilePage.js
│   │   │   ├── InterviewPage.js
│   │   │   └── ResultsPage.js
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   └── speechService.js
│   │   ├── utils/
│   │   │   ├── formatters.js
│   │   │   └── validators.j
│   │   ├── App.js
│   │   ├── index.js
│   │   └── styles.css
│   ├── Dockerfile
│   ├── jsconfig.json
│   ├── nginx.conf
│   ├── package-lock.json
│   ├── package.json
│   └── README.md
├── .gitattributes
├── .gitignore
├── docker-compose.yml
└── README.md

```

## Final notes

- This README is an updated snapshot so you can copy/paste into your repository root README.md.

- The system can be run locally (dev) or inside Docker Compose for easier parity with production.

- For production deployments you will generally:

   - Use a managed Cosmos DB instance (not local emulator).

   - Use OpenAI / Azure OpenAI keys in a secure secrets store.

   - Serve the frontend from a CDN or static host (or container) and the backend from a managed app service / container platform.


## License

This project is licensed under the MIT License — see the LICENSE file for details.


## Acknowledgments

- Azure Speech and AI Avatar Services for providing speech + avatar capabilities

- Semantic Kernel for multi-agent orchestration

- face-api.js / TensorFlow / MediaPipe for client-side proctoring primitives

- Perplexity / OpenAI for enhancement of agent responses and proctoring analysis