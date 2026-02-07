import { parseISO, format } from 'date-fns'
import { ru } from 'date-fns/locale'
import './EventModal.css'

const EventModal = ({ event, onClose }) => {
  if (!event) return null

  const startTime = parseISO(event.start_time)
  const endTime = parseISO(event.end_time)

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  const getEventTypeLabel = (type) => {
    const types = {
      lecture: 'Лекция',
      seminar: 'Семинар',
      workshop: 'Воркшоп',
      networking: 'Нетворкинг',
      conference: 'Конференция',
      default: 'Мероприятие'
    }
    return types[type] || types.default
  }

  return (
    <div className="modal-backdrop" onClick={handleBackdropClick}>
      <div className="modal-content">
        <button className="modal-close" onClick={onClose}>
          ✕
        </button>

        <div className="modal-header">
          <span className={`event-type-badge ${event.event_type || 'default'}`}>
            {getEventTypeLabel(event.event_type)}
          </span>
          <h2 className="modal-title">{event.title}</h2>
        </div>

        <div className="modal-body">
          <div className="info-row">
            <span className="info-icon">📅</span>
            <div className="info-content">
              <div className="info-label">Дата</div>
              <div className="info-value">
                {format(startTime, 'd MMMM yyyy, EEEE', { locale: ru })}
              </div>
            </div>
          </div>

          <div className="info-row">
            <span className="info-icon">🕐</span>
            <div className="info-content">
              <div className="info-label">Время</div>
              <div className="info-value">
                {format(startTime, 'HH:mm')} - {format(endTime, 'HH:mm')}
              </div>
            </div>
          </div>

          {event.speaker && (
            <div className="info-row">
              <span className="info-icon">👤</span>
              <div className="info-content">
                <div className="info-label">Спикер</div>
                <div className="info-value">{event.speaker}</div>
              </div>
            </div>
          )}

          {event.location && (
            <div className="info-row">
              <span className="info-icon">📍</span>
              <div className="info-content">
                <div className="info-label">Место проведения</div>
                <div className="info-value">{event.location}</div>
              </div>
            </div>
          )}

          {event.description && (
            <div className="description-section">
              <h3 className="description-title">Описание</h3>
              <p className="description-text">{event.description}</p>
            </div>
          )}

          {event.max_participants && (
            <div className="info-row">
              <span className="info-icon">👥</span>
              <div className="info-content">
                <div className="info-label">Количество участников</div>
                <div className="info-value">
                  {event.current_participants || 0} / {event.max_participants}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="register-button" onClick={() => alert('Функция регистрации будет добавлена')}>
            Записаться на мероприятие
          </button>
        </div>
      </div>
    </div>
  )
}

export default EventModal
