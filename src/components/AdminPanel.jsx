import { useState } from 'react'
import './AdminPanel.css'

const AdminPanel = ({ isAdmin, onLogin, onLogout, onAddEvent, showLogin }) => {
  const [showLoginForm, setShowLoginForm] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleLogin = (e) => {
    e.preventDefault()
    // Простая проверка пароля (в продакшене использовать настоящую авторизацию)
    if (password === 'terra2026') {
      onLogin()
      setShowLoginForm(false)
      setPassword('')
      setError('')
    } else {
      setError('Неверный пароль')
    }
  }

  const handleLogout = () => {
    onLogout()
    setPassword('')
    setError('')
  }

  if (isAdmin) {
    return (
      <div className="admin-panel logged-in">
        <button className="add-event-btn" onClick={onAddEvent}>
          ➕ Добавить событие
        </button>
        <div className="admin-badge">
          <span className="admin-icon">👨‍💼</span>
          <span className="admin-text">Администратор</span>
        </div>
        <button className="logout-btn" onClick={handleLogout}>
          Выйти
        </button>
      </div>
    )
  }

  // Не показываем панель если не админ и не активирован showLogin
  if (!isAdmin && !showLogin) {
    return null
  }

  return (
    <div className="admin-panel">
      {!showLoginForm ? (
        <button className="login-btn" onClick={() => setShowLoginForm(true)}>
          <span className="lock-icon">🔒</span>
          Войти
        </button>
      ) : (
        <form className="login-form" onSubmit={handleLogin}>
          <input
            type="password"
            className="password-input"
            placeholder="Пароль администратора"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus
          />
          <div className="login-form-buttons">
            <button type="submit" className="submit-btn">
              Войти
            </button>
            <button
              type="button"
              className="cancel-btn"
              onClick={() => {
                setShowLoginForm(false)
                setPassword('')
                setError('')
              }}
            >
              Отмена
            </button>
          </div>
          {error && <div className="error-message">{error}</div>}
        </form>
      )}
    </div>
  )
}

export default AdminPanel
