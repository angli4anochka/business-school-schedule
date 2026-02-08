import { useState } from 'react'
import './LoginModal.css'

const LoginModal = ({ onClose, onLogin }) => {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (password === 'terra2026') {
      onLogin()
      onClose()
    } else {
      setError('Неверный пароль')
      setPassword('')
    }
  }

  return (
    <div className="login-modal-overlay" onClick={onClose}>
      <div className="login-modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="login-modal-close" onClick={onClose}>×</button>

        <div className="login-modal-header">
          <div className="login-modal-icon">🔒</div>
          <h2>Вход в панель администратора</h2>
        </div>

        <form onSubmit={handleSubmit} className="login-modal-form">
          <div className="login-modal-input-group">
            <label htmlFor="password">Пароль</label>
            <input
              id="password"
              type="password"
              className="login-modal-input"
              placeholder="Введите пароль"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoFocus
            />
            {error && <div className="login-modal-error">{error}</div>}
          </div>

          <div className="login-modal-buttons">
            <button type="submit" className="login-modal-btn primary">
              Войти
            </button>
            <button type="button" className="login-modal-btn secondary" onClick={onClose}>
              Отмена
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default LoginModal
