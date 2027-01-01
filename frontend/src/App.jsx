
import { useState } from 'react'
import './App.css'

function App() {
  const [message, setMessage] = useState('')
  const [showResults, setShowResults] = useState(false)
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [clientAnswers, setClientAnswers] = useState('')
  const [savingAnswers, setSavingAnswers] = useState(false)
  const [updateError, setUpdateError] = useState('')
  const [updateSuccess, setUpdateSuccess] = useState('')

  async function analyseRequirements() {
    if (!message.trim()) {
      alert('Please enter your client requirements first.')
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await fetch(
        'http://127.0.0.1:5000/api/analyze',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            client_message: message
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Analysis failed.')
      }

      setAnalysis(data)
      setClientAnswers('')
      setUpdateError('')
      setUpdateSuccess('')
      setShowResults(true)

    } catch (err) {
      setError(err.message || 'Could not connect to the backend.')
    } finally {
      setLoading(false)
    }
  }

  async function submitClientAnswers() {
    if (!clientAnswers.trim()) {
      setUpdateError('Please enter the client answers first.')
      return
    }

    if (!analysis?.analysis_id) {
      setUpdateError('Analysis ID is missing. Please analyse the request again.')
      return
    }

    setSavingAnswers(true)
    setUpdateError('')
    setUpdateSuccess('')

    try {
      const response = await fetch(
        'http://127.0.0.1:5000/api/analyses/' + analysis.analysis_id + '/update',
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            client_answers: clientAnswers
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Could not save client answers.')
      }

      setAnalysis(data.analysis)
      setClientAnswers('')
      setUpdateSuccess('Client answers saved successfully!')

    } catch (err) {
      setUpdateError(err.message || 'Could not connect to the backend.')
    } finally {
      setSavingAnswers(false)
    }
  }

  function displayItems(items) {
    if (!Array.isArray(items)) return []

    return items.map((item, index) => {
      if (typeof item === 'string') return item

      return (
        item.requirement ||
        item.question ||
        item.item ||
        item.label ||
        item.text ||
        item.description ||
        `Item ${index + 1}`
      )
    })
  }

  return (
    <div className="app">

      <nav className="navbar">
        <h2>BriefReady<span>.</span></h2>
        <button className="nav-btn">My Projects</button>
      </nav>

      {!showResults ? (

        <main className="hero">

          <div className="tagline">
            ✦ AI-POWERED FREELANCER WORKSPACE
          </div>

          <h1>
            Great projects start
            <br />
            with <span>clear briefs.</span>
          </h1>

          <p className="description">
            Turn vague client requests into structured project plans.
            Identify missing details, ask smarter questions and
            start every project with clarity.
          </p>

          <div className="input-card">
            <label>YOUR CLIENT'S PROJECT REQUEST</label>

            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Paste your client's project requirements here..."
            />

            {error && <p className="error-message">{error}</p>}

            <div className="input-footer">
              <span>✦ Your requirements will be analysed</span>

              <button
                className="analyze-btn"
                onClick={analyseRequirements}
                disabled={loading}
              >
                {loading ? 'Analysing...' : 'Analyse Requirements →'}
              </button>
            </div>
          </div>

          <div className="features">
            <div>✓ Identify missing requirements</div>
            <div>✓ Generate client questions</div>
            <div>✓ Create structured project briefs</div>
          </div>

        </main>

      ) : (

        <main className="results-page">

          <button
            className="back-btn"
            onClick={() => setShowResults(false)}
          >
            ← Back to input
          </button>

          <div className="results-heading">
            <div className="tagline">✦ ANALYSIS OVERVIEW</div>
            <h1>Project <span>Analysis</span></h1>
            <p>Review the requirements and identify what needs clarification.</p>
          </div>

          <div className="analysis-grid">

            <section className="result-card confirmed">
              <div className="card-heading">
                <span className="status-dot"></span>
                <h3>Confirmed</h3>
                <span className="count">
                  {displayItems(analysis.confirmed).length}
                </span>
              </div>
              <p>Explicitly mentioned by the client.</p>
              <ul>
                {displayItems(analysis.confirmed).map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </section>

            <section className="result-card unclear">
              <div className="card-heading">
                <span className="status-dot"></span>
                <h3>Unclear</h3>
                <span className="count">
                  {displayItems(analysis.unclear).length}
                </span>
              </div>
              <p>Mentioned, but needs more detail.</p>
              <ul>
                {displayItems(analysis.unclear).map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </section>

            <section className="result-card missing">
              <div className="card-heading">
                <span className="status-dot"></span>
                <h3>Missing</h3>
                <span className="count">
                  {displayItems(analysis.missing).length}
                </span>
              </div>
              <p>Not specified in the client request.</p>
              <ul>
                {displayItems(analysis.missing).map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </section>

          </div>

          <section className="questions-card">
            <div className="section-label">NEXT STEPS</div>
            <h2>Questions to ask your client</h2>
            <p>Clarify these points before starting development.</p>

            <ol>
              {displayItems(analysis.questions).map((question, index) => (
                <li key={index}>{question}</li>
              ))}
            </ol>

            <div className="client-answer-section">
              <h3>Client Answers</h3>
              <p>Enter the answers received from your client below.</p>

              <textarea
                value={clientAnswers}
                onChange={(e) => setClientAnswers(e.target.value)}
                placeholder="Enter the client's answers here..."
              />

              {updateError && (
                <p className="error-message">{updateError}</p>
              )}

              {updateSuccess && (
                <p>{updateSuccess}</p>
              )}

              <button
                className="analyze-btn"
                onClick={submitClientAnswers}
                disabled={savingAnswers}
              >
                {savingAnswers ? 'Saving...' : 'Save Client Answers →'}
              </button>
            </div>
          </section>

          <section className="brief-card">
            <div className="section-label">PROJECT SUMMARY</div>
            <h2>Project Brief</h2>
            <p>{analysis.brief || 'No project brief available.'}</p>
          </section>

        </main>
      )}

    </div>
  )
}

export default App