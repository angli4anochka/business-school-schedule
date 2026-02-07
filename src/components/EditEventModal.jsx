import { useState, useEffect } from 'react'
import { parseISO, format } from 'date-fns'
import './EditEventModal.css'

const DAYS_OPTIONS = [
  { value: 1, label: 'Понедельник' },
  { value: 2, label: 'Вторник' },
  { value: 3, label: 'Среда' },
  { value: 4, label: 'Четверг' },
  { value: 5, label: 'Пятница' },
  { value: 6, label: 'Суббота' },
  { value: 0, label: 'Воскресенье' }
]

const FLOORS = [1, 2, 3, 4]

const EditEventModal = ({ event, onClose, onSave, onDelete }) => {
  const [formData, setFormData] = useState({
    title: '',
    speaker: '',
    dayOfWeek: 1,
    floor: 1,
    startTime: '',
    endTime: ''
  })

  useEffect(() => {
    if (event) {
      const startDate = parseISO(event.start_time)
      const endDate = parseISO(event.end_time)

      setFormData({
        title: event.title || '',
        speaker: event.speaker || '',
        dayOfWeek: event.dayOfWeek,
        floor: event.floor,
        startTime: format(startDate, 'HH:mm'),
        endTime: format(endDate, 'HH:mm')
      })
    }
  }, [event])

  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    // Создаем новые временные метки
    const baseDate = '2026-01-20T'
    const start_time = `${baseDate}${formData.startTime}:00.000Z`
    const end_time = `${baseDate}${formData.endTime}:00.000Z`

    const updatedEvent = {
      ...event,
      title: formData.title,
      speaker: formData.speaker,
      dayOfWeek: parseInt(formData.dayOfWeek),
      floor: parseInt(formData.floor),
      start_time,
      end_time
    }

    onSave(updatedEvent)
  }

  const handleDelete = () => {
    if (window.confirm('Вы уверены, что хотите удалить это мероприятие?')) {
      onDelete(event.id)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="edit-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Редактировать мероприятие</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <form className="edit-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Название школы *</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => handleChange('title', e.target.value)}
              required
              placeholder="Введите название школы"
            />
          </div>

          <div className="form-group">
            <label>Спикер</label>
            <input
              type="text"
              value={formData.speaker}
              onChange={(e) => handleChange('speaker', e.target.value)}
              placeholder="Имя спикера (необязательно)"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>День недели *</label>
              <select
                value={formData.dayOfWeek}
                onChange={(e) => handleChange('dayOfWeek', e.target.value)}
                required
              >
                {DAYS_OPTIONS.map(day => (
                  <option key={day.value} value={day.value}>
                    {day.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Этаж *</label>
              <select
                value={formData.floor}
                onChange={(e) => handleChange('floor', e.target.value)}
                required
              >
                {FLOORS.map(floor => (
                  <option key={floor} value={floor}>
                    {floor} этаж
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Время начала *</label>
              <input
                type="time"
                value={formData.startTime}
                onChange={(e) => handleChange('startTime', e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Время окончания *</label>
              <input
                type="time"
                value={formData.endTime}
                onChange={(e) => handleChange('endTime', e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="delete-btn" onClick={handleDelete}>
              🗑️ Удалить
            </button>
            <div className="right-actions">
              <button type="button" className="cancel-btn" onClick={onClose}>
                Отмена
              </button>
              <button type="submit" className="save-btn">
                💾 Сохранить
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EditEventModal
