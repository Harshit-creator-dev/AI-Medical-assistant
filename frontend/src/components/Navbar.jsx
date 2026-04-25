import { useNavigate } from 'react-router-dom'

export default function Navbar() {
  const navigate = useNavigate()
  const raw = localStorage.getItem('medical_user')
  const user = raw ? JSON.parse(raw) : null

  function handleLogout() {
    localStorage.removeItem('medical_user')
    navigate('/', { replace: true })
  }

  return (
    <nav className="navbar">
      <div className="navbar-brand" onClick={() => navigate(user ? '/dashboard' : '/')} style={{ cursor: 'pointer' }}>
        <div className="brand-icon">🏥</div>
        <span>AI Medical</span>
      </div>

      <div className="navbar-user">
        {user ? (
          <>
            <span className="navbar-username">👤 {user.name}</span>
            <button className="btn-logout" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <button className="btn btn-secondary" style={{ padding: '0.4rem 1.1rem', fontSize: '0.9rem' }}
              onClick={() => navigate('/login')}>Login</button>
            <button className="btn btn-primary" style={{ padding: '0.4rem 1.1rem', fontSize: '0.9rem' }}
              onClick={() => navigate('/register')}>Register</button>
          </>
        )}
      </div>
    </nav>
  )
}
