import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'

export default function Dashboard() {
  const navigate = useNavigate()
  const raw = localStorage.getItem('medical_user')
  const user = raw ? JSON.parse(raw) : { name: 'User' }

  const cards = [
    {
      icon: '🧬',
      title: 'AI Disease Prediction',
      desc: 'Tell us your symptoms in natural language and our AI will predict the most likely disease from 60+ conditions.',
      badge: 'NLP Powered',
      path: '/predict-disease',
      gradient: 'from-blue-500 to-cyan-400',
    },
    {
      icon: '🔥',
      title: 'AI Injury Risk Analysis',
      desc: 'Upload a photo of your injury and our deep learning model will classify the burn/injury severity instantly.',
      badge: 'Vision AI',
      path: '/predict-injury',
      gradient: 'from-orange-500 to-red-400',
    },
  ]

  return (
    <>
      <Navbar />

      {/* Dashboard Header */}
      <div className="dashboard-header">
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <h1>👋 Hello, {user.name}!</h1>
          <p>What would you like to analyze today?</p>
        </div>
      </div>

      {/* Cards */}
      <div className="dashboard-cards">
        {cards.map((card, i) => (
          <div
            className="dash-card slide-up"
            key={i}
            onClick={() => navigate(card.path)}
            style={{ animationDelay: `${i * 0.1}s` }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && navigate(card.path)}
          >
            <span className="dash-card-icon">{card.icon}</span>
            <h2>{card.title}</h2>
            <p>{card.desc}</p>
            <span className="dash-badge">{card.badge}</span>
          </div>
        ))}
      </div>

      {/* Info Strip */}
      <div style={{
        maxWidth: '900px', margin: '0 auto 3rem',
        padding: '1.25rem 1.5rem',
        background: '#fffbeb',
        border: '1px solid #fbbf24',
        borderRadius: '12px',
        marginLeft: 'auto', marginRight: 'auto',
        textAlign: 'center',
        fontSize: '0.875rem',
        color: '#92400e',
      }}>
        ⚠️ <strong>Disclaimer:</strong> This tool provides AI-based predictions for informational purposes only.
        Always consult a licensed medical professional for diagnosis and treatment.
      </div>
    </>
  )
}
