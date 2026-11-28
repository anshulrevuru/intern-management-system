# Intern Management System

Full-stack **Intern Placement Readiness** application built with a **FastAPI** backend and a **React + Vite** frontend.

## Project Structure

- `backend/` — FastAPI service (`main.py`), unit tests (`test_backend.py`), and Python dependencies (`requirements.txt`)
- `frontend/` — React 19 + Vite UI (`vite.config.js` proxies `/api` requests to `http://localhost:8000`)
- `run_tasks.py` — Standalone CLI script that runs summary and search tasks against the backend core functions

## Setup & Run Locally

### Prerequisites

- Python 3.10+
- Node.js 18+ and npm

### 1. Start the Backend (FastAPI)

```bash
cd backend
python -m venv venv
# Windows: venv\Scripts\activate
# macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Interactive API docs are available at `http://localhost:8000/docs`.

### 2. Start the Frontend (React + Vite)

In a new terminal from the repository root:

```bash
cd frontend
npm install
npm run dev
```

### 3. Run Tests & CLI Tasks (Optional)

Run backend unit tests:

```bash
cd backend
python -m unittest test_backend.py
```

Run the standalone CLI task runner from the repository root:

```bash
python run_tasks.py
```
