import { parseISO, format } from 'date-fns'
import { ru } from 'date-fns/locale'
import { useState } from 'react'
import './FloorSchedule.css'

const FLOORS = [1, 2, 3, 4]
const DAYS = [
  { name: 'Понедельник', value: 1 },
  { name: 'Вторник', value: 2 },
  { name: 'Среда', value: 3 },
  { name: 'Четверг', value: 4 },
  { name: 'Пятница', value: 5 },
  { name: 'Суббота', value: 6 },
  { name: 'Воскресенье', value: 0 }
]

const FloorSchedule = ({ events, onEventClick, isAdmin = false, onEditEvent }) => {
  const [selectedFloor, setSelectedFloor] = useState(1)

  const getEventsForCell = (floor, dayOfWeek) => {
    return events.filter(event => event.floor === floor && event.dayOfWeek === dayOfWeek)
  }

  const formatTime = (event) => {
    if (!event) return ''
    const start = parseISO(event.start_time)
    const end = parseISO(event.end_time)
    return `${format(start, 'HH:mm')} - ${format(end, 'HH:mm')}`
  }

  return (
    <div className="floor-schedule">
      {/* Навигация по этажам (только для десктопа) */}
      <div className="floor-navigation">
        {FLOORS.map(floor => (
          <button
            key={floor}
            className={`floor-nav-btn ${selectedFloor === floor ? 'active' : ''}`}
            onClick={() => setSelectedFloor(floor)}
          >
            {floor} этаж
          </button>
        ))}
      </div>

      <div className="schedule-table">
        {/* Десктопная версия */}
        <div className="table-header">
          {DAYS.map(day => (
            <div key={day.value} className="day-column header-cell">
              {day.name}
            </div>
          ))}
        </div>

        <div className="table-row" data-floor={selectedFloor}>
          {DAYS.map(day => {
            const cellEvents = getEventsForCell(selectedFloor, day.value)
            return (
              <div
                key={`${selectedFloor}-${day.value}`}
                className="day-column-wrapper"
              >
                <div className="day-header-mobile">{day.name}</div>
                <div className={`day-column cell ${cellEvents.length > 0 ? 'has-events' : 'empty-cell'}`}>
                  {cellEvents.length > 0 ? (
                    <div className="cell-events-list">
                      {cellEvents.map((event) => (
                        <div
                          key={event.id}
                          className={`event-item ${isAdmin ? 'admin-mode' : ''}`}
                        >
                          <div className="event-content">
                            <div className="event-title">{event.title}</div>
                            <div className="event-time">{formatTime(event)}</div>
                          </div>
                          {isAdmin && (
                            <button
                              className="edit-event-btn"
                              onClick={(e) => {
                                e.stopPropagation()
                                onEditEvent(event)
                              }}
                              title="Редактировать"
                            >
                              ✏️
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="no-event">—</div>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {/* Мобильная версия - дни недели с сеткой этажей 2x2 */}
        {DAYS.map(day => (
          <div key={`mobile-${day.value}`} className="mobile-day-section">
            <div className="day-header">{day.name}</div>
            <div className="floors-grid">
              {FLOORS.map(floor => {
                const cellEvents = getEventsForCell(floor, day.value)
                return (
                  <div key={`${floor}-${day.value}`} className="floor-cell">
                    <div className="floor-cell-header">{floor} этаж</div>
                    {cellEvents.length > 0 ? (
                      <div className="cell-events-list">
                        {cellEvents.map((event) => (
                          <div key={event.id} className={`event-item ${isAdmin ? 'admin-mode' : ''}`}>
                            <div className="event-content">
                              <div className="event-title">{event.title}</div>
                              <div className="event-time">{formatTime(event)}</div>
                            </div>
                            {isAdmin && (
                              <button
                                className="edit-event-btn"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  onEditEvent(event)
                                }}
                                title="Редактировать"
                              >
                                ✏️
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="no-event">—</div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default FloorSchedule
