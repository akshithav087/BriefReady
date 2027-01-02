import { useState } from "react";
import "./App.css";



const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

function App() {
  const [message, setMessage] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [clientAnswers, setClientAnswers] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");

  const analyzeProject = async () => {
    if (!message.trim()) {
      setError("Please enter project requirements.");
      return;
    }

    setLoading(true);
    setError("");
    setSaveMessage("");
    setResult(null);
    setClientAnswers("");

    try {
      const response = await fetch(
        ${API_BASE_URL}/api/analyze,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ client_message: message }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Analysis failed");
      }

      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const saveAnswers = async () => {
    if (!clientAnswers.trim()) {
      setError("Please enter the client's answers.");
      return;
    }

    setSaving(true);
    setError("");
    setSaveMessage("");

    try {
      const response = await fetch(
        ${API_BASE_URL}/api/analyses/${result.analysis_id}/update,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ client_answers: clientAnswers }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not save answers.");
      }

      setResult((previous) => ({
        ...previous,
        ...data.analysis,
        analysis_id: data.analysis_id,
      }));

      setSaveMessage("Client answers saved and analysis updated!");
      setClientAnswers("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const renderItems = (items) => {
    if (!Array.isArray(items) || items.length === 0) {
      return <p>None identified.</p>;
    }

    return (
      <ul>
        {items.map((item, index) => (
          <li key={index}>
            <strong>
              {typeof item === "string"
                ? item
                : item.requirement || item.question || JSON.stringify(item)}
            </strong>
            {typeof item === "object" && item.evidence && (
              <p>Evidence: {item.evidence}</p>
            )}
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div className="app">
      <header>
        <h1>BriefReady</h1>
        <p>Turn client ideas into clear project requirements.</p>
      </header>

      <main>
        <h2>Project Analysis</h2>

        <textarea
          placeholder="Enter your client's project requirements..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />

        <button onClick={analyzeProject} disabled={loading}>
          {loading ? "Analyzing..." : "Analyze Project"}
        </button>

        {error && <p className="error">{error}</p>}

        {result && (
          <section className="results">
            <h2>Project Analysis Results</h2>

            <div className="analysis-section confirmed">
              <h3>Confirmed Requirements</h3>
              {renderItems(result.confirmed)}
            </div>

            <div className="analysis-section unclear">
              <h3>Unclear Requirements</h3>
              {renderItems(result.unclear)}
            </div>

            <div className="analysis-section missing">
              <h3>Missing Requirements</h3>
              {renderItems(result.missing)}
            </div>

            <div className="analysis-section questions">
              <h3>Questions to Ask Your Client</h3>
              {renderItems(result.questions)}
            </div>

            <h3>Project Brief</h3>
            <pre>{result.brief || "Project brief unavailable."}</pre>

            <hr />

            <h2>Client Answers</h2>
            <p>Enter the answers received from your client below.</p>

            <textarea
              placeholder="Enter the client's answers here..."
              value={clientAnswers}
              onChange={(e) => setClientAnswers(e.target.value)}
            />

            <button onClick={saveAnswers} disabled={saving}>
              {saving ? "Saving..." : "Save Answers & Update Analysis"}
            </button>

            {saveMessage && <p>{saveMessage}</p>}
          </section>
        )}
      </main>
    </div>
  );
}

export default App;