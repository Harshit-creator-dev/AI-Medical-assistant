import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import axios from 'axios'
import Spinner from '../components/Spinner'

const API = 'http://localhost:8000/api'

export default function Register() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    name: '', age: '', email: '', mobile: '',
    gender: '', height: '', weight: '',
    medical_history: '', password: '', confirm_password: '',
  })

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
    setError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    // Basic validation
    if (form.password !== form.confirm_password) {
      setError('Passwords do not match.')
      return
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setLoading(true)
    try {
      const { data } = await axios.post(`${API}/register/`, {
        name: form.name,
        age: parseInt(form.age),
        email: form.email,
        mobile: form.mobile,
        gender: form.gender,
        height: parseFloat(form.height),
        weight: parseFloat(form.weight),
        medical_history: form.medical_history,
        password: form.password,
      })

      // Navigate to OTP verification
      navigate('/verify-otp', { state: { email: form.email } })

    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-logo">
            <div className="logo-icon">🏥</div>
          </div>
          <Spinner text="Sending OTP to your email..." />
        </div>
      </div>
    )
  }

  return (
    <div className="auth-page">
      <div className="auth-card auth-card-wide fade-in">
        <div className="auth-logo">
          <div className="logo-icon">🏥</div>
          <h2>Create Your Account</h2>
          <p>Fill in your health profile to get started</p>
        </div>

        {error && <div className="alert alert-error">⚠️ {error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input className="form-control" type="text" name="name"
                placeholder="John Doe" value={form.name} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label className="form-label">Age *</label>
              <input className="form-control" type="number" name="age"
                placeholder="25" min="1" max="120" value={form.age} onChange={handleChange} required />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Email Address *</label>
            <input className="form-control" type="email" name="email"
              placeholder="you@example.com" value={form.email} onChange={handleChange} required />
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Mobile Number *</label>
              <input className="form-control" type="tel" name="mobile"
                placeholder="+91 9876543210" value={form.mobile} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label className="form-label">Gender *</label>
              <select className="form-control" name="gender" value={form.gender} onChange={handleChange} required>
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Height (cm) *</label>
              <input className="form-control" type="number" name="height"
                placeholder="170" step="0.1" value={form.height} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label className="form-label">Weight (kg) *</label>
              <input className="form-control" type="number" name="weight"
                placeholder="65" step="0.1" value={form.weight} onChange={handleChange} required />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Past Medical History <span style={{ color: 'var(--text-light)', fontWeight: 400 }}>(optional)</span></label>
            <textarea className="form-control" name="medical_history"
              placeholder="e.g. diabetes, hypertension, allergies..."
              value={form.medical_history} onChange={handleChange} rows={3} />
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Password *</label>
              <input className="form-control" type="password" name="password"
                placeholder="Min 6 characters" value={form.password} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm Password *</label>
              <input className="form-control" type="password" name="confirm_password"
                placeholder="Repeat password" value={form.confirm_password} onChange={handleChange} required />
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full">
            📧 Send OTP & Continue
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem', color: 'var(--text-mid)' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Login here</Link>
        </p>
      </div>
    </div>
  )
}
