export default function Spinner({ text = 'Processing...' }) {
  return (
    <div className="spinner-overlay">
      <div className="spinner"></div>
      <p className="spinner-text">{text}</p>
    </div>
  )
}
