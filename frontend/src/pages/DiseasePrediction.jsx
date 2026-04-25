import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import Navbar from '../components/Navbar'
import Spinner from '../components/Spinner'

const API = 'http://localhost:8000/api'

const STEPS = [
  { label: 'Current Symptoms', key: 'current_symptoms', placeholder: 'e.g. I have a sore throat, fever, and body aches...', question: 'What are your main symptoms?' },
  { label: 'Other Symptoms', key: 'other_symptoms', placeholder: 'e.g. runny nose, loss of smell...', question: 'Any additional symptoms you noticed?' },
  { label: 'Past Symptoms', key: 'past_symptoms', placeholder: 'e.g. had similar fever last month, history of allergies...', question: 'Any past or recurring symptoms?' },
]

export default function DiseasePrediction() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState({ current_symptoms: '', other_symptoms: '', past_symptoms: '' })
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  function handleChange(e) {
    setAnswers({ ...answers, [STEPS[step].key]: e.target.value })
    setError('')
  }

  function handleNext() {
    if (step === 0 && !answers.current_symptoms.trim()) {
      setError('Please describe your current symptoms.')
      return
    }
    if (step < STEPS.length - 1) { setStep(step + 1) }
    else { handlePredict() }
  }

  async function handlePredict() {
    setLoading(true)
    setError('')
    try {
      const { data } = await axios.post(`${API}/predict-disease/`, answers)
      setResult(data)
    } catch (err) {
      setError(err.response?.data?.error || 'Prediction failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  function handleReset() {
    setAnswers({ current_symptoms: '', other_symptoms: '', past_symptoms: '' })
    setStep(0)
    setResult(null)
    setError('')
  }

  const currentStep = STEPS[step]

  return (
    <>
      <Navbar />
      <div className="prediction-page">
        {/* Back link */}
        <div className="back-link" onClick={() => navigate('/dashboard')}>
          ← Back to Dashboard
        </div>

        <div className="page-header">
          <h1>🧬 AI Disease Prediction</h1>
          <p>Describe your symptoms and our AI will analyze them</p>
        </div>

        {!result ? (
          <div className="card">
            <div className="card-body">
              {/* Step indicator */}
              {!loading && (
                <div className="step-indicator">
                  {STEPS.map((_, i) => (
                    <div
                      key={i}
                      className={`step-dot ${i === step ? 'active' : i < step ? 'done' : ''}`}
                    />
                  ))}
                  <span style={{ marginLeft: 'auto', fontSize: '0.8rem', color: 'var(--text-light)' }}>
                    Step {step + 1} of {STEPS.length}
                  </span>
                </div>
              )}

              {loading ? (
                <Spinner text="🧬 Analyzing your symptoms with AI..." />
              ) : (
                <>
                  <div className="form-group">
                    <label className="form-label" style={{ fontSize: '1rem', color: 'var(--text-dark)' }}>
                      {currentStep.question}
                    </label>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-light)', marginBottom: '0.75rem' }}>
                      {step > 0 && '(Optional — skip if none)'}
                    </p>
                    <textarea
                      className="form-control"
                      placeholder={currentStep.placeholder}
                      value={answers[currentStep.key]}
                      onChange={handleChange}
                      rows={4}
                      autoFocus
                      id={`symptom-step-${step}`}
                    />
                  </div>

                  {error && <div className="alert alert-error">⚠️ {error}</div>}

                  <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                    {step > 0 && (
                      <button className="btn btn-secondary" onClick={() => { setStep(step - 1); setError('') }} style={{ flex: 1 }}>
                        ← Back
                      </button>
                    )}
                    <button className="btn btn-primary" onClick={handleNext} style={{ flex: 2 }}>
                      {step === STEPS.length - 1 ? '🔍 Predict Disease' : 'Next →'}
                    </button>
                  </div>

                  {step < STEPS.length - 1 && step > 0 && (
                    <button
                      onClick={handlePredict}
                      style={{
                        display: 'block', width: '100%', marginTop: '0.75rem',
                        background: 'none', border: 'none', color: 'var(--text-light)',
                        fontSize: '0.85rem', cursor: 'pointer', padding: '0.5rem',
                        textDecoration: 'underline',
                      }}
                    >
                      Skip remaining & predict now
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        ) : (
          /* Result */
          <div className="fade-in">
            <div className="card">
              <div className="card-body">
                <h3 style={{ color: 'var(--text-mid)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                  📝 Symptoms Analyzed
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {STEPS.map((s, i) => answers[s.key] && (
                    <div key={i} style={{
                      background: 'var(--bg)', padding: '0.6rem 1rem',
                      borderRadius: '8px', fontSize: '0.875rem', color: 'var(--text-mid)'
                    }}>
                      <strong>{s.label}:</strong> {answers[s.key]}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="result-card">
              <h3>🎯 Predicted Disease</h3>
              <div className="result-disease">{result.predicted_disease}</div>
              <div className="result-note">
                ⚠️ <strong>Important:</strong> This is an AI prediction based on your symptoms.
                Please consult a qualified healthcare provider for proper medical advice and treatment.
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
              <button className="btn btn-secondary" onClick={handleReset} style={{ flex: 1 }}>
                🔄 New Prediction
              </button>
              <button className="btn btn-primary" onClick={() => navigate('/dashboard')} style={{ flex: 1 }}>
                ← Dashboard
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
