import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import Navbar from '../components/Navbar'
import Spinner from '../components/Spinner'

const API = 'http://localhost:8000/api'

export default function InjuryPrediction() {
  const navigate = useNavigate()
  const fileInputRef = useRef(null)
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  function handleFileSelect(e) {
    const file = e.target.files?.[0]
    if (!file) return
    processFile(file)
  }

  function handleDrop(e) {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (file) processFile(file)
  }

  function processFile(file) {
    const allowed = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp']
    if (!allowed.includes(file.type)) {
      setError('Please upload a JPEG or PNG image.')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Image must be less than 10MB.')
      return
    }
    setImageFile(file)
    setResult(null)
    setError('')
    const reader = new FileReader()
    reader.onloadend = () => setImagePreview(reader.result)
    reader.readAsDataURL(file)
  }

  async function handlePredict() {
    if (!imageFile) {
      setError('Please upload an image first.')
      return
    }
    setLoading(true)
    setError('')
    const formData = new FormData()
    formData.append('image', imageFile)

    try {
      const { data } = await axios.post(`${API}/predict-injury/`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setResult(data)
    } catch (err) {
      setError(err.response?.data?.error || 'Analysis failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  function handleReset() {
    setImageFile(null)
    setImagePreview(null)
    setResult(null)
    setError('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const getSeverityColor = (label) => {
    if (!label) return '#f97316'
    if (label.toLowerCase().includes('first')) return '#22c55e'
    if (label.toLowerCase().includes('second')) return '#f97316'
    return '#ef4444'
  }

  return (
    <>
      <Navbar />
      <div className="prediction-page">
        <div className="back-link" onClick={() => navigate('/dashboard')}>
          ← Back to Dashboard
        </div>

        <div className="page-header">
          <h1>🔥 AI Injury Risk Analysis</h1>
          <p>Upload a photo of your injury for AI-powered burn degree classification</p>
        </div>

        <div className="card">
          <div className="card-body">
            {loading ? (
              <Spinner text="🔥 Analyzing injury image with AI..." />
            ) : (
              <>
                {/* Image preview */}
                {imagePreview ? (
                  <div className="image-preview">
                    <img src={imagePreview} alt="Injury preview" />
                  </div>
                ) : (
                  <div
                    className="upload-zone"
                    onClick={() => fileInputRef.current?.click()}
                    onDrop={handleDrop}
                    onDragOver={(e) => e.preventDefault()}
                    onDragEnter={(e) => e.preventDefault()}
                  >
                    <div className="upload-zone-icon">📸</div>
                    <h3>Upload Injury Image</h3>
                    <p>Drag & drop or click to browse<br />(JPEG, PNG — max 10MB)</p>
                  </div>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/jpg,image/webp"
                  onChange={handleFileSelect}
                  style={{ display: 'none' }}
                  id="injury-image-input"
                />

                {error && <div className="alert alert-error" style={{ marginTop: '1rem' }}>⚠️ {error}</div>}

                <div style={{ display: 'flex', gap: '1rem', marginTop: '1.25rem' }}>
                  {imagePreview && (
                    <button className="btn btn-secondary" onClick={() => fileInputRef.current?.click()} style={{ flex: 1 }}>
                      📁 Change Image
                    </button>
                  )}
                  <button
                    className="btn btn-primary"
                    onClick={handlePredict}
                    disabled={!imageFile}
                    style={{ flex: 2 }}
                  >
                    🔍 Analyze Injury
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Result */}
        {result && !loading && (
          <div className="injury-result-card fade-in">
            <h3>🔥 Injury Classification Result</h3>
            <div className="injury-label" style={{ color: getSeverityColor(result.label) }}>
              {result.label}
            </div>

            <div style={{ marginTop: '0.75rem', color: '#9a3412', fontSize: '0.875rem' }}>
              AI Confidence: <strong>{result.confidence}%</strong>
            </div>
            <div className="confidence-bar" style={{ marginTop: '0.5rem' }}>
              <div
                className="confidence-fill"
                style={{
                  width: `${result.confidence}%`,
                  background: `linear-gradient(90deg, ${getSeverityColor(result.label)}, ${getSeverityColor(result.label)}99)`
                }}
              />
            </div>

            <div className="result-note" style={{ background: 'rgba(255,255,255,0.6)', marginTop: '1rem', color: '#7c2d12' }}>
              ⚠️ <strong>Important:</strong> This AI analysis is for informational purposes only.
              For burns or injuries, seek immediate emergency medical care if severe.
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.25rem' }}>
              <button className="btn btn-secondary" onClick={handleReset} style={{ flex: 1 }}>
                🔄 Analyze Another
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
