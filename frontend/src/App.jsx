import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Home from './pages/Home'
import Register from './pages/Register'
import OTPVerify from './pages/OTPVerify'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import DiseasePrediction from './pages/DiseasePrediction'
import InjuryPrediction from './pages/InjuryPrediction'
import './index.css'

// Protected route helper
function ProtectedRoute({ children }) {
  const user = localStorage.getItem('medical_user')
  return user ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-otp" element={<OTPVerify />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={
          <ProtectedRoute><Dashboard /></ProtectedRoute>
        } />
        <Route path="/predict-disease" element={
          <ProtectedRoute><DiseasePrediction /></ProtectedRoute>
        } />
        <Route path="/predict-injury" element={
          <ProtectedRoute><InjuryPrediction /></ProtectedRoute>
        } />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
