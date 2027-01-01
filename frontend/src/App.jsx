
import { useState } from 'react'
import './App.css'

function App() {
  const [message, setMessage] = useState('')
  const [showResults, setShowResults] = useState(false)

  function analyseRequirements() {
    if (!message.trim()) {
      alert('Please enter your client requirements first.')
      return
    }

    setShowResults(true)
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

            <div className="input-footer">
              <span>✦ Your requirements will be analysed by AI</span>

              <button
                className="analyze-btn"
                onClick={analyseRequirements}
              >
                Analyse Requirements →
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

          <div className="sample-notice">
            Sample preview only — real AI analysis will be connected to the backend.
          </div>

          <div className="analysis-grid">

            <section className="result-card confirmed">
              <div className="card-heading">
                <span className="status-dot"></span>
                <h3>Confirmed</h3>
                <span className="count">3</span>
              </div>
              <p>Explicitly mentioned by the client.</p>
              <ul>
                <li>Product listings</li>
                <li>Payment options</li>
                <li>Delivery tracking</li>
              </ul>
            </section>

            <section className="result-card unclear">
              <div className="card-heading">
                <span className="status-dot"></span>
                <h3>Unclear</h3>
                <span className="count">1</span>
              </div>
              <p>Mentioned, but needs more detail.</p>
              <ul>
                <li>What does "modern design" mean to the client?</li>
              </ul>
            </section>

            <section className="result-card missing">
              <div className="card-heading">
                <span className="status-dot"></span>
                <h3>Missing</h3>
                <span className="count">4</span>
              </div>
              <p>Not specified in the client request.</p>
              <ul>
                <li>Number of products</li>
                <li>Budget</li>
                <li>Exact deadline</li>
                <li>Required website pages</li>
              </ul>
            </section>

          </div>

          <section className="questions-card">
            <div className="section-label">NEXT STEPS</div>
            <h2>Questions to ask your client</h2>
            <p>Clarify these points before starting development.</p>

            <ol>
              <li>How many products should be listed initially?</li>
              <li>What is your expected project budget?</li>
              <li>When would you like the website completed?</li>
              <li>Which pages do you need on the website?</li>
              <li>Do you have any design references for the modern look?</li>
            </ol>
          </section>

          <section className="brief-card">
            <div className="section-label">PROJECT SUMMARY</div>
            <h2>Project Brief</h2>
            <p>
              An e-commerce website for a clothing business, including
              product listings, payment options and delivery tracking.
              Design preferences, scope, budget and timeline require
              further clarification.
            </p>
          </section>

        </main>
      )}

    </div>
  )
}

export default App
