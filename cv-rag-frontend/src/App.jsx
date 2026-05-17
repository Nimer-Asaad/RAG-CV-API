import { useState } from "react";
import axios from "axios";

function App() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(false);

  const askQuestion = async () => {
    if (!question.trim()) return;

    setLoading(true);

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/ask",
        {
          question: question,
        }
      );

      setAnswer(response.data.answer);
      setSources(response.data.sources || []);
    } catch (error) {
      console.error(error);
      alert("Error talking to backend");
    }

    setLoading(false);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0f172a",
        color: "white",
        padding: "40px",
        fontFamily: "Arial",
      }}
    >
      <h1 style={{ fontSize: "42px" }}>
        CV RAG Assistant 🚀
      </h1>

      <div
        style={{
          display: "flex",
          gap: "10px",
          marginTop: "30px",
        }}
      >
        <input
          type="text"
          placeholder="Ask about candidates..."
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          style={{
            flex: 1,
            padding: "15px",
            borderRadius: "10px",
            border: "none",
            fontSize: "16px",
          }}
        />

        <button
          onClick={askQuestion}
          style={{
            padding: "15px 25px",
            borderRadius: "10px",
            border: "none",
            background: "#2563eb",
            color: "white",
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          Ask
        </button>
      </div>

      {loading && (
        <p style={{ marginTop: "20px" }}>
          Thinking...
        </p>
      )}

      {answer && (
        <div
          style={{
            marginTop: "30px",
            background: "#1e293b",
            padding: "20px",
            borderRadius: "12px",
          }}
        >
          <h2>Answer</h2>

          <p>{answer}</p>
        </div>
      )}

      {sources.length > 0 && (
        <div style={{ marginTop: "30px" }}>
          <h2>Sources</h2>

          {sources.map((source, index) => (
            <div
              key={index}
              style={{
                background: "#1e293b",
                padding: "15px",
                marginTop: "10px",
                borderRadius: "10px",
              }}
            >
              <p>
                <strong>Score:</strong>{" "}
                {source.score}
              </p>

              <p>
                <strong>Document:</strong>{" "}
                {source.metadata?.doc_name}
              </p>

              <p>
                <strong>Chunk:</strong>{" "}
                {source.metadata?.text}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;