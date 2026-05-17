import os
from dotenv import load_dotenv

from pinecone import Pinecone
from sentence_transformers import SentenceTransformer

from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser


load_dotenv()

PINECONE_API_KEY = os.getenv("PINECONE_API_KEY")
PINECONE_INDEX = os.getenv("PINECONE_INDEX")
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")
OPENROUTER_MODEL = os.getenv("OPENROUTER_MODEL")

embedding_model = SentenceTransformer("BAAI/bge-small-en-v1.5")

pc = Pinecone(api_key=PINECONE_API_KEY)
index = pc.Index(PINECONE_INDEX)


def retrieve_docs(question: str, top_k: int = 4):
    query_vector = embedding_model.encode(question).tolist()

    results = index.query(
        vector=query_vector,
        top_k=top_k,
        include_metadata=True
    )

    return results["matches"]


def format_docs(matches):
    docs = []

    for match in matches:
        metadata = match.get("metadata", {})
        text = metadata.get("text", "")
        source = metadata.get("source", "Unknown CV")

        docs.append(f"Source: {source}\n{text}")

    return "\n\n---\n\n".join(docs)


prompt = ChatPromptTemplate.from_template("""
You are an HR assistant analyzing CVs.

Answer the user question using ONLY the context below.
If the answer is not in the context, say you don't know.

Context:
{context}

Question:
{question}
""")


llm = ChatOpenAI(
    model=OPENROUTER_MODEL,
    api_key=OPENROUTER_API_KEY,
    base_url="https://openrouter.ai/api/v1",
    temperature=0.2
)

chain = prompt | llm | StrOutputParser()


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