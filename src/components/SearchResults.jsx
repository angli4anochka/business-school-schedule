import { parseISO, format } from 'date-fns'
import './SearchResults.css'

const DAYS_MAP = {
  1: 'Понедельник',
  2: 'Вторник',
  3: 'Среда',
  4: 'Четверг',
  5: 'Пятница',
  6: 'Суббота',
  0: 'Воскресенье'
}

const SearchResults = ({ events, searchTerm, onClearSearch }) => {
  const formatTime = (event) => {
    if (!event) return ''
    const start = parseISO(event.start_time)
    const end = parseISO(event.end_time)
    return `${format(start, 'HH:mm')} - ${format(end, 'HH:mm')}`
  }

  if (!searchTerm) {
    return null
  }

  return (
    <div className="search-results">
      <div className="search-results-header">
        <h2>Результаты поиска: "{searchTerm}"</h2>
        <p className="results-count">Найдено: {events.length} {events.length === 1 ? 'школа' : 'школ'}</p>
        <button className="back-to-schedule" onClick={onClearSearch}>
          ← Вернуться к расписанию
        </button>
      </div>

      {events.length === 0 ? (
        <div className="no-results">
          <p>По вашему запросу ничего не найдено</p>
          <p className="no-results-hint">Попробуйте изменить поисковый запрос</p>
        </div>
      ) : (
        <>
          {/* Табличный вид для десктопа */}
          <div className="results-table-container">
            <table className="results-table">
              <thead>
                <tr>
                  <th>Название школы</th>
                  <th>День недели</th>
                  <th>Этаж</th>
                  <th>Время</th>
                  <th>Спикер</th>
                </tr>
              </thead>
              <tbody>
                {events.map((event) => (
                  <tr key={event.id}>
                    <td className="school-name">{event.title}</td>
                    <td className="day-name">{DAYS_MAP[event.dayOfWeek]}</td>
                    <td className="floor-number">{event.floor} этаж</td>
                    <td className="time-slot">{formatTime(event)}</td>
                    <td className="speaker-name">{event.speaker || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Карточный вид для мобильных */}
          <div className="results-cards">
            {events.map((event) => (
              <div key={event.id} className="result-card">
                <div className="result-card-title">{event.title}</div>
                <div className="result-card-info">
                  <div className="result-card-row">
                    <span className="result-card-label">День недели:</span>
                    <span className="result-card-value day">{DAYS_MAP[event.dayOfWeek]}</span>
                  </div>
                  <div className="result-card-row">
                    <span className="result-card-label">Этаж:</span>
                    <span className="result-card-value floor">{event.floor} этаж</span>
                  </div>
                  <div className="result-card-row">
                    <span className="result-card-label">Время:</span>
                    <span className="result-card-value time">{formatTime(event)}</span>
                  </div>
                  <div className="result-card-row">
                    <span className="result-card-label">Спикер:</span>
                    <span className="result-card-value speaker">{event.speaker || '—'}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default SearchResults
