import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'

export default function Home() {
  const navigate = useNavigate()

  return (
    <>
      <Navbar />

      {/* Hero */}
      <section className="hero">
        <div className="hero-content fade-in">
          <h1>Your AI-Powered<br /><span>Medical Assistant</span></h1>
          <p>
            Get instant disease predictions from your symptoms and injury risk analysis
            from photos — powered by state-of-the-art machine learning models.
          </p>
          <div className="hero-buttons">
            <button className="btn-hero-primary" onClick={() => navigate('/register')}>
              🚀 Get Started Free
            </button>
            <button className="btn-hero-secondary" onClick={() => navigate('/login')}>
              🔐 Login
            </button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features-section">
        <div className="section-title">
          <h2>What We Offer</h2>
          <p>Advanced healthcare intelligence at your fingertips</p>
        </div>
        <div className="features-grid">
          {[
            {
              icon: '🧬', color: '#ebf8ff',
              title: 'AI Disease Prediction',
              desc: 'Describe your symptoms in natural language and our NLP model predicts the most likely condition from 60+ diseases.',
            },
            {
              icon: '🔥', color: '#fff7ed',
              title: 'Burn Injury Analysis',
              desc: 'Upload a photo of an injury and our deep learning model classifies burn severity — First, Second, or Third Degree.',
            },
            {
              icon: '🔒', color: '#f0fff4',
              title: 'Secure & Private',
              desc: 'Your health data is protected with hashed passwords and OTP-verified registration. No data is shared.',
            },
            {
              icon: '⚡', color: '#fdf4ff',
              title: 'Instant Results',
              desc: 'Get predictions in seconds. No waiting, no appointments. Just describe your symptoms and get answers.',
            },
          ].map((f, i) => (
            <div className="feature-card" key={i}>
              <div className="feature-icon" style={{ background: f.color }}>{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it Works */}
      <section className="how-section">
        <div className="section-title">
          <h2>How It Works</h2>
          <p>Three simple steps to get your health insights</p>
        </div>
        <div className="steps-grid">
          {[
            { num: '1', title: 'Create Account', desc: 'Register with your health profile and verify via OTP sent to your email.' },
            { num: '2', title: 'Describe Symptoms', desc: 'Type your symptoms or upload an injury image for our AI to analyze.' },
            { num: '3', title: 'Get Insights', desc: 'Receive instant, AI-powered health predictions to guide your decisions.' },
          ].map((s, i) => (
            <div className="step-card" key={i}>
              <div className="step-number">{s.num}</div>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <h2>Ready to take control of your health?</h2>
        <p>Join thousands of users getting smarter health insights every day.</p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={() => navigate('/register')}>
            ✨ Create Free Account
          </button>
          <button className="btn btn-secondary" onClick={() => navigate('/login')}>
            Already have an account? Login
          </button>
        </div>
      </section>

      <footer className="footer">
        <p>© 2024 AI Medical Assistant &nbsp;·&nbsp; Made with <span>♥</span> for better healthcare</p>
      </footer>
    </>
  )
}
