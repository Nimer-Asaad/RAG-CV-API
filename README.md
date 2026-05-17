# 🚀 RAG CV API — AI-Powered CV Analysis System

An advanced **Retrieval-Augmented Generation (RAG)** system built using:

- Python
- FastAPI
- LangChain
- Pinecone
- SentenceTransformers
- OpenRouter LLMs
- React + Vite Frontend

This project allows users to ask natural-language HR questions about a collection of CVs and receive intelligent AI-generated answers grounded in real candidate data.

---

# 📌 Project Overview

The system works as an intelligent HR assistant.

It can:

✅ Analyze multiple CVs  
✅ Retrieve relevant candidate information  
✅ Perform semantic search using embeddings  
✅ Generate AI answers using LLMs  
✅ Return source CV chunks with similarity scores  
✅ Expose a FastAPI backend API  
✅ Provide a modern React frontend interface

---

# 🧠 RAG Architecture

The complete pipeline:

```text
PDF CVs
    ↓
Text Extraction
    ↓
Chunking
    ↓
Embedding Generation
    ↓
Pinecone Vector Database
    ↓
Similarity Search
    ↓
Context Retrieval
    ↓
LLM Generation (OpenRouter)
    ↓
Final AI Answer
```

---

# 📂 Project Structure

```text
RAG-CV-API/
│
├── CV_RAG_API/
│   ├── rag.py
│   ├── main.py
│   ├── test_rag.py
│   ├── requirements.txt
│   └── .env
│
├── cv-rag-frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
├── README.md
└── .gitignore
```

> Important: `.env`, `venv/`, and `node_modules/` should not be pushed to GitHub.

---

# ⚡ Backend Technologies

## 🔹 FastAPI

Used to build the REST API layer for the RAG system.

Main endpoints:

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | Root endpoint to confirm the API is running |
| `/health` | GET | Health check endpoint |
| `/ask` | POST | Sends a user question to the RAG pipeline |

Example root response:

```json
{
  "message": "CV RAG API is running"
}
```

Example health response:

```json
{
  "status": "ok"
}
```

---

## 🔹 Pinecone

Pinecone is used as the vector database.

Responsibilities:

- Store CV embeddings
- Search for the most semantically relevant CV chunks
- Return top matching chunks with similarity scores
- Provide metadata such as source file name and text content

In the RAG flow, Pinecone is the retrieval layer.

---

## 🔹 SentenceTransformers

The embedding model used:

```python
BAAI/bge-small-en-v1.5
```

This model converts text into vectors.

It is used for:

- CV chunks → vector embeddings
- User questions → vector embeddings

Embedding dimension:

```text
384
```

---

## 🔹 LangChain

LangChain is used to connect the retrieved context with the LLM.

Used for:

- Prompt template creation
- LLM chaining
- Output parsing
- Clean RAG pipeline structure

---

## 🔹 OpenRouter

OpenRouter is used to access the LLM.

The LLM is responsible for:

- Reading the retrieved CV context
- Answering HR-related questions
- Summarizing candidates
- Comparing skills
- Explaining candidate strengths

---

# 🧩 Core Backend Logic

The backend logic mainly exists inside `rag.py`.

---

## 1️⃣ Load Environment Variables

```python
from dotenv import load_dotenv
load_dotenv()
```

This loads sensitive configuration from `.env`, including:

- `PINECONE_API_KEY`
- `PINECONE_INDEX`
- `OPENROUTER_API_KEY`
- `OPENROUTER_MODEL`

---

## 2️⃣ Initialize the Embedding Model

```python
embedding_model = SentenceTransformer("BAAI/bge-small-en-v1.5")
```

This model is responsible for converting the user question into a vector.

Example:

```text
"Who has Python experience?"
```

becomes a numerical vector that Pinecone can search with.

---

## 3️⃣ Connect to Pinecone

```python
pc = Pinecone(api_key=PINECONE_API_KEY)
index = pc.Index(PINECONE_INDEX)
```

This connects the application to the Pinecone index that already contains embedded CV chunks.

---

## 4️⃣ Retrieve Similar Documents

```python
def retrieve_docs(question: str, top_k: int = 4):
    query_vector = embedding_model.encode(question).tolist()

    results = index.query(
        vector=query_vector,
        top_k=top_k,
        include_metadata=True
    )

    return results["matches"]
```

This function:

1. Receives the user question
2. Converts the question into an embedding vector
3. Searches Pinecone
4. Returns the top matching CV chunks

---

## 5️⃣ Format Retrieved Documents

```python
def format_docs(matches):
    docs = []

    for match in matches:
        metadata = match.get("metadata", {})
        text = metadata.get("text", "")
        source = metadata.get("source", "Unknown CV")

        docs.append(f"Source: {source}\n{text}")

    return "\n\n---\n\n".join(docs)
```

This function prepares the retrieved chunks as readable context for the LLM.

Each chunk includes:

- Source CV name
- Retrieved text

---

## 6️⃣ Prompt Template

```python
prompt = ChatPromptTemplate.from_template("""
You are an HR assistant analyzing CVs.

Answer the user question using ONLY the context below.
If the answer is not in the context, say you don't know.

Context:
{context}

Question:
{question}
""")
```

The prompt forces the model to answer only based on retrieved CV context.

This reduces hallucination and keeps the answer grounded.

---

## 7️⃣ Initialize the LLM

```python
llm = ChatOpenAI(
    model=OPENROUTER_MODEL,
    api_key=OPENROUTER_API_KEY,
    base_url="https://openrouter.ai/api/v1",
    temperature=0.2
)
```

Important settings:

- `model`: comes from `.env`
- `base_url`: OpenRouter endpoint
- `temperature=0.2`: makes answers more focused and less random

---

## 8️⃣ Build the LangChain Chain

```python
chain = prompt | llm | StrOutputParser()
```

The chain flow:

```text
Prompt Template → LLM → String Output
```

---

## 9️⃣ Main Query Function

```python
def run_query(question: str):
    matches = retrieve_docs(question)
    context = format_docs(matches)

    answer = chain.invoke({
        "context": context,
        "question": question
    })

    return {
        "answer": answer,
        "sources": [
            {
                "score": match.get("score"),
                "metadata": match.get("metadata", {})
            }
            for match in matches
        ]
    }
```

This is the main RAG function.

It:

1. Takes a question
2. Retrieves similar CV chunks
3. Formats them into context
4. Sends context + question to the LLM
5. Returns the final answer and sources

---

# 🌐 FastAPI Backend

The backend API is defined in `main.py`.

---

## FastAPI App

```python
app = FastAPI(title="CV RAG API")
```

Creates the FastAPI application.

---

## CORS Configuration

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

This allows the React frontend to call the backend.

Allowed frontend URLs:

```text
http://localhost:5173
http://127.0.0.1:5173
```

---

## Request Model

```python
class AskRequest(BaseModel):
    question: str
```

This defines the expected body for the `/ask` endpoint.

Example request:

```json
{
  "question": "Who has Python experience?"
}
```

---

## Root Endpoint

```python
@app.get("/")
def root():
    return {"message": "CV RAG API is running"}
```

Used to confirm that the API is running.

---

## Health Endpoint

```python
@app.get("/health")
def health():
    return {"status": "ok"}
```

Used to check backend health.

---

## Ask Endpoint

```python
@app.post("/ask")
def ask(request: AskRequest):
    return run_query(request.question)
```

This endpoint connects the frontend to the RAG pipeline.

---

# 💻 Frontend

The frontend is built using:

- React
- Vite
- JavaScript / TypeScript depending on project setup
- Axios or Fetch API

Frontend responsibilities:

✅ Accept user questions  
✅ Send POST requests to FastAPI  
✅ Display AI-generated answers  
✅ Show loading states  
✅ Display returned sources  
✅ Provide a clean user interface

---

# 🔥 API Flow

## User Question

```text
Who has Python experience?
```

## Frontend Request

```http
POST http://127.0.0.1:8000/ask
Content-Type: application/json
```

```json
{
  "question": "Who has Python experience?"
}
```

## Backend Process

```text
Receive question
    ↓
Embed question
    ↓
Search Pinecone
    ↓
Retrieve top CV chunks
    ↓
Format context
    ↓
Send to OpenRouter LLM
    ↓
Return answer + sources
```

## Example Response

```json
{
  "answer": "The retrieved CV context shows that one or more candidates have Python experience...",
  "sources": [
    {
      "score": 0.82,
      "metadata": {
        "source": "candidate_cv.pdf",
        "text": "Python, Machine Learning, FastAPI..."
      }
    }
  ]
}
```

---

# 🧪 Testing the RAG Pipeline

The file `test_rag.py` is used to test the backend logic without running the frontend.

```python
from rag import run_query

result = run_query("Who has Python experience?")

print(result["answer"])
```

Run it with:

```bash
python test_rag.py
```

If everything is configured correctly, it should return an AI-generated answer.

---

# ⚙️ Environment Variables

Create a `.env` file inside the backend folder:

```env
PINECONE_API_KEY=YOUR_PINECONE_API_KEY
PINECONE_INDEX=YOUR_PINECONE_INDEX_NAME
OPENROUTER_API_KEY=YOUR_OPENROUTER_API_KEY
OPENROUTER_MODEL=YOUR_OPENROUTER_MODEL
```

Example:

```env
PINECONE_API_KEY=xxxxxxxxxxxxxxxx
PINECONE_INDEX=cv-rag-index
OPENROUTER_API_KEY=xxxxxxxxxxxxxxxx
OPENROUTER_MODEL=openai/gpt-4o-mini
```

> Do not push `.env` to GitHub.

---

# ▶️ Backend Setup

## 1️⃣ Go to Backend Folder

```bash
cd CV_RAG_API
```

## 2️⃣ Create Virtual Environment

```bash
python -m venv venv
```

## 3️⃣ Activate Virtual Environment

### Windows PowerShell

```bash
.\venv\Scripts\activate
```

### macOS / Linux

```bash
source venv/bin/activate
```

## 4️⃣ Install Dependencies

```bash
pip install -r requirements.txt
```

If `requirements.txt` is not available yet, install manually:

```bash
pip install fastapi uvicorn python-dotenv pinecone sentence-transformers langchain-openai langchain-core
```

## 5️⃣ Run Backend Server

```bash
uvicorn main:app --reload
```

Backend URL:

```text
http://127.0.0.1:8000
```

---

# 💻 Frontend Setup

## 1️⃣ Go to Frontend Folder

```bash
cd cv-rag-frontend
```

## 2️⃣ Install Dependencies

```bash
npm install
```

## 3️⃣ Run Frontend

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

---

# ✅ Running Backend and Frontend Together

Open two terminals.

## Terminal 1 — Backend

```bash
cd CV_RAG_API
.\venv\Scripts\activate
uvicorn main:app --reload
```

## Terminal 2 — Frontend

```bash
cd cv-rag-frontend
npm run dev
```

Then open:

```text
http://localhost:5173
```

Ask a question such as:

```text
Who has Python experience?
```

If everything is working, the backend terminal should show something like:

```text
POST /ask 200 OK
```

---

# 🛡️ .gitignore

Recommended `.gitignore`:

```gitignore
# Python
venv/
__pycache__/
*.pyc
*.pyo
*.pyd
.env

# Node
node_modules/
dist/
.env.local
.env.development.local
.env.test.local
.env.production.local

# System
.DS_Store
Thumbs.db

# IDE
.vscode/
.idea/
```

This prevents pushing:

- API keys
- Virtual environment files
- Node modules
- Cache files
- Build outputs

---

# 🧠 Example Questions

You can test the system using questions like:

```text
Who has Python experience?
```

```text
Which candidate has machine learning skills?
```

```text
Who worked with React or frontend development?
```

```text
Which CV mentions FastAPI?
```

```text
Who has experience with databases like MongoDB or SQL?
```

```text
Summarize the strongest candidate for an AI internship.
```

```text
Compare the top candidates for a backend role.
```

---

# 🧠 What This Project Demonstrates

This project demonstrates practical knowledge in:

- Retrieval-Augmented Generation
- Vector databases
- Semantic search
- Prompt engineering
- LLM integration
- API development
- Backend/frontend integration
- AI-powered HR tools
- Pinecone similarity search
- LangChain pipelines
- Real-world AI application structure

---

# 📈 Future Improvements

Possible future upgrades:

- Streaming AI responses
- Semantic Q&A cache
- Authentication system
- Upload CVs dynamically from the frontend
- Admin dashboard
- Candidate ranking system
- Better source highlighting
- Docker support
- Cloud deployment
- Role-based candidate matching
- PDF upload and automatic indexing
- Better error handling
- UI improvements

---

# 👨‍💻 Author

## Nimer Asaad

Computer Engineering Student — AI Focus

GitHub:

```text
https://github.com/Nimer-Asaad
```

Repository:

```text
https://github.com/Nimer-Asaad/RAG-CV-API
```

---

# ⭐ Final Notes

This project is a complete end-to-end AI engineering workflow combining:

- CV data
- Embeddings
- Vector search
- Context retrieval
- LLM reasoning
- FastAPI backend
- React frontend

It represents a practical implementation of a modern RAG-based AI application.
