import { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import axios from 'axios'
import Spinner from '../components/Spinner'

const API = 'http://localhost:8000/api'

export default function OTPVerify() {
  const navigate = useNavigate()
  const location = useLocation()
  const email = location.state?.email || ''

  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [resending, setResending] = useState(false)

  async function handleVerify(e) {
    e.preventDefault()
    if (otp.length !== 6) {
      setError('Please enter the 6-digit OTP.')
      return
    }
    setLoading(true)
    setError('')
    try {
      await axios.post(`${API}/verify-otp/`, { email, otp })
      setSuccess('✅ Account created successfully! Redirecting to login...')
      setTimeout(() => navigate('/login'), 2000)
    } catch (err) {
      setError(err.response?.data?.error || 'OTP verification failed.')
    } finally {
      setLoading(false)
    }
  }

  async function handleResend() {
    setResending(true)
    setError('')
    try {
      await axios.post(`${API}/resend-otp/`, { email })
      setSuccess('📧 New OTP sent to your email!')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to resend OTP.')
    } finally {
      setResending(false)
    }
  }

  if (!email) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="alert alert-error">No email found. Please register first.</div>
          <button className="btn btn-primary btn-full" onClick={() => navigate('/register')}>Go to Register</button>
        </div>
      </div>
    )
  }

  return (
    <div className="auth-page">
      <div className="auth-card fade-in">
        <div className="auth-logo">
          <div className="logo-icon">📧</div>
          <h2>Verify Your Email</h2>
          <p>We sent a 6-digit OTP to<br /><strong>{email}</strong></p>
        </div>

        {error && <div className="alert alert-error">⚠️ {error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {loading ? (
          <Spinner text="Verifying OTP..." />
        ) : (
          <form onSubmit={handleVerify}>
            <div className="form-group">
              <label className="form-label" style={{ textAlign: 'center', display: 'block' }}>
                Enter OTP
              </label>
              <input
                className="otp-input"
                type="text"
                maxLength={6}
                value={otp}
                onChange={(e) => { setOtp(e.target.value.replace(/\D/g, '')); setError('') }}
                placeholder="● ● ● ● ● ●"
                autoFocus
                id="otp-input"
              />
            </div>

            <button type="submit" className="btn btn-primary btn-full">
              ✓ Verify OTP
            </button>

            <div style={{ textAlign: 'center', marginTop: '1.25rem' }}>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-mid)', marginBottom: '0.5rem' }}>
                Didn't receive the email? Check your spam folder.
              </p>
              <button
                type="button"
                onClick={handleResend}
                disabled={resending}
                style={{
                  background: 'none', border: 'none',
                  color: 'var(--primary)', fontWeight: 600,
                  fontSize: '0.9rem', cursor: 'pointer',
                  textDecoration: 'underline',
                }}
              >
                {resending ? '⏳ Sending...' : '🔄 Resend OTP'}
              </button>
            </div>
          </form>
        )}

        <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.85rem', color: 'var(--text-mid)' }}>
          <Link to="/register" style={{ color: 'var(--primary)' }}>← Back to Register</Link>
        </p>
      </div>
    </div>
  )
}
