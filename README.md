# 🤖 AI Smart Mock Interview Platform

> **A full-stack AI interview preparation prototype with Gemini-based question generation, structured answer evaluation, contextual follow-ups, and a FastAPI + React application.**

---

## 🌟 Key Features

- **👤 JWT User Authentication & Security**: Secure registration, login, password hashing (`bcrypt`), and token authorization interceptors.
- **📄 Resume Skill Extraction**: Automated PDF/text resume parsing with tech stack skill matrix detection (`Python`, `FastAPI`, `React`, `PostgreSQL`, `Docker`, `JWT`).
- **🧠 Advanced LLM & Function Calling Engine**:
  - Structured JSON tool declarations (`evaluate_response_tool`, `generate_followup_tool`).
  - Multi-turn dynamic follow-up interviewer probing candidate responses in real-time.
  - Prompt Engineering templates for System Design, Technical Deep Dives, STAR Behavioral Framework, and Code Efficiency.
- **🎤 Interactive Audio & Voice Chamber**:
  - Live **Audio Waveform Spectrum Visualizer** during mic dictation (Web Speech API).
  - Speech synthesis (AI voice interviewer reading questions aloud).
  - Countdown timers per question.
- **📊 Multi-Dimensional Competency Scorecard**:
  - Interactive Radar Chart (`Recharts`) evaluating Technical Depth, Communication Clarity, STAR Format, and Time/Space Complexity.
  - Ideal model answer rubric & actionable suggestions.
- **📈 Analytics Dashboard**: Total sessions, score progress trends over time, resume match scores, and interview log history.

---

## 🏗️ Architecture & System Design

```mermaid
sequenceDiagram
    autonumber
    actor Candidate as Candidate / User
    participant React as React + TS Frontend
    participant API as FastAPI REST API
    participant Service as Service Layer (Interview & LLM)
    participant LLM as Gemini LLM / Function Caller
    participant DB as SQLite / PostgreSQL DB

    Candidate->>React: Upload PDF Resume
    React->>API: POST /api/resume/upload
    API->>Service: Parse Text & Skill Matrix
    Service-->>DB: Store Resume Metadata
    API-->>React: Return Detected Skills & Recommended Roles

    Candidate->>React: Setup Interview Parameters
    React->>API: POST /api/interview/create
    API->>Service: Create Session & Request Questions
    Service->>LLM: Prompt Engineering Request (Role + Skills + Difficulty)
    LLM-->>Service: Structured Questions Array
    Service-->>DB: Save Interview Session & Questions
    API-->>React: Return Questions & Timer Setup

    Candidate->>React: Submit Response (Voice/Text)
    React->>API: POST /api/interview/submit-answer
    API->>Service: Evaluate Answer
    Service->>LLM: Function Call (evaluate_response_tool)
    LLM-->>Service: Return JSON Tool Execution (Scores & Feedback)
    Service-->>DB: Save Scorecard Entry
    
    Candidate->>React: Click "AI Follow-Up Probe"
    React->>API: POST /api/interview/generate-followup
    API->>Service: Dynamic Probing Request
    Service->>LLM: Function Call (generate_followup_tool)
    LLM-->>Service: Probing Follow-Up Question
    Service-->>DB: Append Dynamic Question
    API-->>React: Render AI Follow-Up Question
```

---

## AI engineering implementation

| Capability | Code |
|---|---|
| LLM question generation, structured evaluation and follow-ups | [LLM service](backend/app/services/llm_service.py) |
| Gemini integration | [Gemini service](backend/app/services/gemini_service.py) |
| Resume parsing | [Resume parser](backend/app/services/resume_parser.py) |
| Interview session orchestration | [Interview engine](backend/app/services/interview_engine.py) |
| Answer and STAR evaluation | [STAR evaluator](backend/app/services/star_evaluator.py) |
| API integration smoke test | [test_backend.py](test_backend.py) |

The LLM service includes rule-based fallbacks; a response generated in fallback mode is not evidence of live Gemini performance. The system is a coaching prototype, not a validated hiring assessment. Use fictional or anonymized resumes for demos. Do not commit uploaded resumes or secrets.

### Evaluation roadmap
- Compare the LLM rubric against independently human-scored answers (agreement and per-dimension error).
- Validate structured response schemas and exercise malformed/empty LLM responses.
- Measure question generation and feedback latency separately for live and fallback modes.
- Check robustness across answer length and difficulty; use a held-out test set.

These are recommended validation steps, not reported benchmarks.

## 💼 Project highlights

**AI Smart Mock Interview Platform** *(Full Stack AI Personal Project)*
- Built an AI technical interview prototype using **FastAPI**, **React (TypeScript)**, and **PostgreSQL/SQLAlchemy**.
- Engineered an **LLM Gateway with Function Calling (Tools API)** and custom **Prompt Engineering pipelines** to generate role-specific questions and perform multi-dimensional answer evaluation (STAR framework, Code Complexity, Clarity).
- Implemented **Multi-Turn Dynamic Follow-up Probing** that analyzes candidate responses in real-time and triggers contextual follow-up technical questions.
- Designed a **PDF Resume Skill Parser** extracting technical competencies, match scores, and recommended career paths.
- Crafted a responsive **Glassmorphism UI** with Web Speech API voice dictation, live audio waveform visualizers, and interactive competency radar analytics (`Recharts`).

---

## 🛠️ Tech Stack & Service Layer

| Domain | Technology | Purpose |
| :--- | :--- | :--- |
| **Backend API** | FastAPI, Python 3.10, Pydantic v2 | High-performance async REST API endpoints |
| **ORM & DB** | SQLAlchemy, SQLite / PostgreSQL | Database persistence & entity relationships |
| **AI / LLMs** | Gemini API, Prompt Engineering | Structured prompts, JSON tool calls |
| **Tool Calling** | LLM Function Calling | Structured function execution (`evaluate_response_tool`, `generate_followup_tool`) |
| **Auth** | JWT, bcrypt | Protected routes, Bearer token headers |
| **Frontend** | React 18, TypeScript, Vite | Modern SPA shell with strict typing |
| **Styling** | Tailwind CSS, Lucide Icons | Dark glassmorphism design system |
| **Analytics** | Recharts, Canvas Confetti | Radar graphs, score progress trend charts |

---

## 📡 API Endpoint Overview

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register new user account & return JWT |
| `POST` | `/api/auth/login` | Authenticate user & return JWT token |
| `GET` | `/api/auth/me` | Fetch authenticated user profile |
| `POST` | `/api/resume/upload` | Upload PDF resume, extract text & tech skills |
| `GET` | `/api/resume/list` | List user uploaded resumes |
| `POST` | `/api/interview/create` | Launch interview session via LLM Prompt Engineering |
| `GET` | `/api/interview/{id}` | Retrieve session details and question list |
| `POST` | `/api/interview/submit-answer` | Evaluate candidate response via LLM Function Calling |
| `POST` | `/api/interview/generate-followup`| Dynamic multi-turn follow-up question probe |
| `GET` | `/api/feedback/{session_id}` | Retrieve comprehensive scorecard & radar report |
| `GET` | `/api/dashboard/stats` | Fetch aggregate user stats & score progress trends |
| `GET` | `/api/llm/tools` | Expose declared LLM Function Calling JSON schemas |

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- Python 3.10+
- Node.js v18+ & npm

### 2. Backend Setup
```bash
cd backend

# Install python dependencies
pip install -r requirements.txt

# Run FastAPI Server
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
- FastAPI OpenAPI Docs: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

### 3. Frontend Setup
```bash
cd frontend

# Install npm packages
npm install

# Start Vite dev server
npm run dev
```
- Web Application: [http://localhost:5173](http://localhost:5173)

---

## 🐳 Docker Deployment

To containerize the backend service:
```bash
cd backend
docker build -t mock-interview-backend .
docker run -d -p 8000:8000 --name mock-interview-api mock-interview-backend
```

---

## 📝 License
Distributed under the MIT License. See `LICENSE` for more information.
