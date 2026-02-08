import { useState, useEffect } from 'react'
import FloorSchedule from './components/FloorSchedule'
import EventModal from './components/EventModal'
import SearchResults from './components/SearchResults'
import AdminPanel from './components/AdminPanel'
import EditEventModal from './components/EditEventModal'
import AddEventModal from './components/AddEventModal'
import LoginModal from './components/LoginModal'
import eventsData from './data/events.json'
import './App.css'
import SearchBar from "./components/SearchBar.jsx";


function App() {
  const [events, setEvents] = useState([])
  const [filteredEvents, setFilteredEvents] = useState([])
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [isAdmin, setIsAdmin] = useState(false)
  const [editingEvent, setEditingEvent] = useState(null)
  const [isAddingEvent, setIsAddingEvent] = useState(false)
  const [showLoginPanel, setShowLoginPanel] = useState(false)

  // Загрузка событий из JSON
  useEffect(() => {
    loadEvents()
  }, [])

  const loadEvents = () => {
    try {
      setLoading(true)

      // Просто используем импортированные данные
      setEvents(eventsData)
      setFilteredEvents(eventsData)

      setLoading(false)
    } catch (err) {
      console.error('Ошибка загрузки данных:', err)
      setEvents([])
      setFilteredEvents([])
      setLoading(false)
    }
  }

  // Поиск и фильтрация
  const handleSearch = ({ searchTerm, eventType }) => {
    let filtered = events

    // Фильтр по типу
    if (eventType && eventType !== 'all') {
      filtered = filtered.filter(event => event.event_type === eventType)
    }

    // Поиск по тексту
    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      filtered = filtered.filter(event =>
        event.title?.toLowerCase().includes(term) ||
        event.speaker?.toLowerCase().includes(term) ||
        event.location?.toLowerCase().includes(term) ||
        event.description?.toLowerCase().includes(term)
      )
    }

    setSearchTerm(searchTerm)
    setFilteredEvents(filtered)
  }

  // Очистка поиска
  const handleClearSearch = () => {
    setSearchTerm('')
    setFilteredEvents(events)
  }

  // Авторизация админа
  const handleLogin = () => {
    setIsAdmin(true)
    localStorage.setItem('isAdmin', 'true')
  }

  const handleLogout = () => {
    setIsAdmin(false)
    localStorage.removeItem('isAdmin')
  }

  // Проверка авторизации при загрузке
  useEffect(() => {
    const adminStatus = localStorage.getItem('isAdmin')
    if (adminStatus === 'true') {
      setIsAdmin(true)
    }
  }, [])

  // Обработка редактирования события
  const handleEditEvent = (event) => {
    setEditingEvent(event)
  }

  // Сохранение изменений
  const handleSaveEvent = async (updatedEvent) => {
    try {
      // Отправляем обновленное событие на сервер
      const response = await fetch(`http://localhost:3001/api/events/${updatedEvent.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedEvent),
      })

      if (!response.ok) {
        throw new Error('Ошибка сохранения')
      }

      const updatedEvents = events.map(event =>
        event.id === updatedEvent.id ? updatedEvent : event
      )
      setEvents(updatedEvents)
      setFilteredEvents(updatedEvents)
      setEditingEvent(null)

      alert('✅ Изменения успешно сохранены в файл!')
    } catch (error) {
      console.error('Ошибка сохранения:', error)
      alert('❌ Ошибка сохранения. Убедитесь, что сервер запущен (npm run server)')
    }
  }

  // Удаление события
  const handleDeleteEvent = async (eventId) => {
    try {
      // Отправляем запрос на удаление
      const response = await fetch(`http://localhost:3001/api/events/${eventId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Ошибка удаления')
      }

      const updatedEvents = events.filter(event => event.id !== eventId)
      setEvents(updatedEvents)
      setFilteredEvents(updatedEvents)
      setEditingEvent(null)

      alert('✅ Мероприятие успешно удалено из файла!')
    } catch (error) {
      console.error('Ошибка удаления:', error)
      alert('❌ Ошибка удаления. Убедитесь, что сервер запущен (npm run server)')
    }
  }

  // Добавление нового события
  const handleAddEvent = async (newEvent) => {
    try {
      // Отправляем запрос на создание
      const response = await fetch('http://localhost:3001/api/events/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newEvent),
      })

      if (!response.ok) {
        throw new Error('Ошибка создания')
      }

      const updatedEvents = [...events, newEvent]
      setEvents(updatedEvents)
      setFilteredEvents(updatedEvents)
      setIsAddingEvent(false)

      alert('✅ Новое мероприятие успешно добавлено!')
    } catch (error) {
      console.error('Ошибка создания:', error)
      alert('❌ Ошибка создания. Убедитесь, что сервер запущен (npm run server)')
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-top">
          {isAdmin && (
            <AdminPanel
              isAdmin={isAdmin}
              onLogin={handleLogin}
              onLogout={handleLogout}
              onAddEvent={() => setIsAddingEvent(true)}
              showLogin={showLoginPanel}
            />
          )}
          <div className="logo-container">
            <div
              className="logo-circle"
              onClick={() => !isAdmin && setShowLoginPanel(true)}
              style={{ cursor: !isAdmin ? 'pointer' : 'default' }}
              title={!isAdmin ? 'Нажмите для входа' : ''}
            ></div>
            <h1 className="app-title">TERRA</h1>
          </div>
        </div>

        <div className="app-search">
          <p className="app-subtitle">Расписание мероприятий бизнес-школы</p>
          <SearchBar onSearch={handleSearch} />
        </div>
      </header>

      <main className="app-main">
        {loading ? (
          <div className="loading">
            <div className="loader"></div>
            <p>Загрузка мероприятий...</p>
          </div>
        ) : searchTerm ? (
          <SearchResults
            events={filteredEvents}
            searchTerm={searchTerm}
            onClearSearch={handleClearSearch}
          />
        ) : (
          <FloorSchedule
            events={filteredEvents}
            onEventClick={setSelectedEvent}
            isAdmin={isAdmin}
            onEditEvent={handleEditEvent}
          />
        )}
      </main>

      {selectedEvent && (
        <EventModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
        />
      )}

      {editingEvent && (
        <EditEventModal
          event={editingEvent}
          onClose={() => setEditingEvent(null)}
          onSave={handleSaveEvent}
          onDelete={handleDeleteEvent}
        />
      )}

      {isAddingEvent && (
        <AddEventModal
          onClose={() => setIsAddingEvent(false)}
          onAdd={handleAddEvent}
        />
      )}

      {showLoginPanel && !isAdmin && (
        <LoginModal
          onClose={() => setShowLoginPanel(false)}
          onLogin={handleLogin}
        />
      )}
    </div>
  )
}

export default App
