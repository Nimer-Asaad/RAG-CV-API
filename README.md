# CV-RAG-Assistant

CV-RAG-Assistant is a full-stack CV question-answering app with a FastAPI backend and a React/Vite frontend.

## Tech Stack

- Backend: FastAPI, Uvicorn, Pinecone, SentenceTransformers, LangChain, OpenRouter
- Frontend: React, Vite, Axios
- Runtime: Python and Node.js

## Repository Structure

- `CV_RAG_API/` - FastAPI backend
- `cv-rag-frontend/` - React/Vite frontend

## Environment Variables

Create a `.env` file in `CV_RAG_API/` with these values:

- `PINECONE_API_KEY`
- `PINECONE_INDEX`
- `OPENROUTER_API_KEY`
- `OPENROUTER_MODEL`

Do not commit `.env` or any secret values.

## Backend Setup

From `CV_RAG_API/`:

1. Create and activate a virtual environment.
2. Install the Python dependencies used by the backend.
3. Start the API server with Uvicorn.

Example:

```powershell
cd CV_RAG_API
python -m venv venv
.\venv\Scripts\activate
pip install fastapi uvicorn python-dotenv pinecone sentence-transformers langchain-openai langchain-core
uvicorn main:app --reload
```

## Frontend Setup

From `cv-rag-frontend/`:

1. Install Node dependencies.
2. Start the Vite development server.

Example:

```powershell
cd cv-rag-frontend
npm install
npm run dev
```

## Running The App

1. Start the backend in `CV_RAG_API/`.
2. Start the frontend in `cv-rag-frontend/`.
3. Open the Vite URL shown in the terminal, usually `http://localhost:5173`.
