import { useState, useEffect } from 'react'
import {
  startOfWeek,
  endOfWeek,
  addDays,
  format,
  isSameDay,
  addWeeks,
  subWeeks,
  parseISO,
  isWithinInterval
} from 'date-fns'
import { ru } from 'date-fns/locale'
import './WeeklyCalendar.css'

const WeeklyCalendar = ({ events, onEventClick }) => {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [weekStart, setWeekStart] = useState(null)
  const [weekEnd, setWeekEnd] = useState(null)
  const [weekDays, setWeekDays] = useState([])

  useEffect(() => {
    const start = startOfWeek(currentDate, { weekStartsOn: 1 }) // Понедельник
    const end = endOfWeek(currentDate, { weekStartsOn: 1 })

    setWeekStart(start)
    setWeekEnd(end)

    // Генерируем массив дней недели
    const days = []
    for (let i = 0; i < 7; i++) {
      days.push(addDays(start, i))
    }
    setWeekDays(days)
  }, [currentDate])

  const goToPreviousWeek = () => {
    setCurrentDate(subWeeks(currentDate, 1))
  }

  const goToNextWeek = () => {
    setCurrentDate(addWeeks(currentDate, 1))
  }

  const goToToday = () => {
    setCurrentDate(new Date())
  }

  const getEventsForDay = (day) => {
    if (!events) return []

    return events.filter(event => {
      const eventDate = parseISO(event.start_time)
      return isSameDay(eventDate, day)
    })
  }

  const getEventTimeRange = (event) => {
    const start = parseISO(event.start_time)
    const end = parseISO(event.end_time)
    return `${format(start, 'HH:mm')} - ${format(end, 'HH:mm')}`
  }

  return (
    <div className="weekly-calendar">
      <div className="calendar-header">
        <div className="header-controls">
          <button onClick={goToPreviousWeek} className="nav-button">
            ← Предыдущая неделя
          </button>
          <button onClick={goToToday} className="today-button">
            Сегодня
          </button>
          <button onClick={goToNextWeek} className="nav-button">
            Следующая неделя →
          </button>
        </div>
        <h2 className="week-range">
          {weekStart && weekEnd && (
            <>
              {format(weekStart, 'd MMMM', { locale: ru })} - {format(weekEnd, 'd MMMM yyyy', { locale: ru })}
            </>
          )}
        </h2>
      </div>

      <div className="calendar-grid">
        <div className="day-headers">
          {weekDays.map((day, index) => (
            <div
              key={index}
              className={`day-header ${isSameDay(day, new Date()) ? 'today' : ''}`}
            >
              <div className="day-name">{format(day, 'EEEE', { locale: ru })}</div>
              <div className="day-number">{format(day, 'd')}</div>
            </div>
          ))}
        </div>

        <div className="week-grid">
          {weekDays.map((day, index) => {
            const dayEvents = getEventsForDay(day)

            return (
              <div
                key={index}
                className={`day-column ${isSameDay(day, new Date()) ? 'today' : ''}`}
              >
                {dayEvents.length === 0 ? (
                  <div className="no-events">Нет мероприятий</div>
                ) : (
                  <div className="events-list">
                    {dayEvents.map((event) => (
                      <div
                        key={event.id}
                        className={`event-card ${event.event_type || 'default'}`}
                        onClick={() => onEventClick && onEventClick(event)}
                      >
                        <div className="event-time">
                          {getEventTimeRange(event)}
                        </div>
                        <div className="event-title">{event.title}</div>
                        {event.speaker && (
                          <div className="event-speaker">{event.speaker}</div>
                        )}
                        {event.location && (
                          <div className="event-location">{event.location}</div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default WeeklyCalendar
