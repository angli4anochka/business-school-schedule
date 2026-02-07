import express from 'express'
import cors from 'cors'

const app = express()

// Middleware
app.use(cors())
app.use(express.json())

// Хранилище событий в памяти (для serverless)
let events = []

// GET - получить все события
app.get('/api/events', async (req, res) => {
  try {
    res.json(events)
  } catch (error) {
    console.error('Ошибка чтения данных:', error)
    res.status(500).json({ error: 'Ошибка чтения данных' })
  }
})

// POST - сохранить все события
app.post('/api/events', async (req, res) => {
  try {
    const newEvents = req.body

    if (!Array.isArray(newEvents)) {
      return res.status(400).json({ error: 'Данные должны быть массивом' })
    }

    events = newEvents

    console.log(`✅ Сохранено ${events.length} событий`)
    res.json({
      success: true,
      message: 'События успешно сохранены',
      count: events.length
    })
  } catch (error) {
    console.error('Ошибка сохранения данных:', error)
    res.status(500).json({ error: 'Ошибка сохранения данных' })
  }
})

// PUT - обновить одно событие
app.put('/api/events/:id', async (req, res) => {
  try {
    const eventId = req.params.id
    const updatedEvent = req.body

    const index = events.findIndex(e => e.id === eventId)
    if (index === -1) {
      return res.status(404).json({ error: 'Событие не найдено' })
    }

    events[index] = updatedEvent

    console.log(`✅ Обновлено событие: ${updatedEvent.title}`)
    res.json({ success: true, event: updatedEvent })
  } catch (error) {
    console.error('Ошибка обновления события:', error)
    res.status(500).json({ error: 'Ошибка обновления события' })
  }
})

// POST - создать новое событие
app.post('/api/events/create', async (req, res) => {
  try {
    const newEvent = req.body

    if (!newEvent.title || !newEvent.start_time || !newEvent.end_time) {
      return res.status(400).json({ error: 'Не все обязательные поля заполнены' })
    }

    events.push(newEvent)

    console.log(`✅ Создано новое событие: ${newEvent.title}`)
    res.json({ success: true, event: newEvent })
  } catch (error) {
    console.error('Ошибка создания события:', error)
    res.status(500).json({ error: 'Ошибка создания события' })
  }
})

// DELETE - удалить событие
app.delete('/api/events/:id', async (req, res) => {
  try {
    const eventId = req.params.id

    const filteredEvents = events.filter(e => e.id !== eventId)

    if (filteredEvents.length === events.length) {
      return res.status(404).json({ error: 'Событие не найдено' })
    }

    events = filteredEvents

    console.log(`✅ Удалено событие с ID: ${eventId}`)
    res.json({ success: true, message: 'Событие удалено' })
  } catch (error) {
    console.error('Ошибка удаления события:', error)
    res.status(500).json({ error: 'Ошибка удаления события' })
  }
})

export default app
