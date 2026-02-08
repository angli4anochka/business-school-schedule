import express from 'express'
import cors from 'cors'
import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = process.env.PORT || 3000

// Middleware
app.use(cors())
app.use(express.json())

// Путь к JSON файлу с данными
const EVENTS_FILE = path.join(__dirname, 'src', 'data', 'events.json')

// GET - получить все события
app.get('/api/events', async (req, res) => {
  try {
    const data = await fs.readFile(EVENTS_FILE, 'utf-8')
    const events = JSON.parse(data)
    res.json(events)
  } catch (error) {
    console.error('Ошибка чтения файла:', error)
    res.status(500).json({ error: 'Ошибка чтения данных' })
  }
})

// POST - сохранить все события
app.post('/api/events', async (req, res) => {
  try {
    const events = req.body

    // Валидация данных
    if (!Array.isArray(events)) {
      return res.status(400).json({ error: 'Данные должны быть массивом' })
    }

    // Сохраняем данные в файл с красивым форматированием
    await fs.writeFile(
      EVENTS_FILE,
      JSON.stringify(events, null, 2),
      'utf-8'
    )

    console.log(`✅ Сохранено ${events.length} событий в ${EVENTS_FILE}`)
    res.json({
      success: true,
      message: 'События успешно сохранены',
      count: events.length
    })
  } catch (error) {
    console.error('Ошибка сохранения файла:', error)
    res.status(500).json({ error: 'Ошибка сохранения данных' })
  }
})

// PUT - обновить одно событие
app.put('/api/events/:id', async (req, res) => {
  try {
    const eventId = req.params.id
    const updatedEvent = req.body

    // Читаем текущие данные
    const data = await fs.readFile(EVENTS_FILE, 'utf-8')
    let events = JSON.parse(data)

    // Находим и обновляем событие
    const index = events.findIndex(e => e.id === eventId)
    if (index === -1) {
      return res.status(404).json({ error: 'Событие не найдено' })
    }

    events[index] = updatedEvent

    // Сохраняем обратно
    await fs.writeFile(
      EVENTS_FILE,
      JSON.stringify(events, null, 2),
      'utf-8'
    )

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

    // Валидация данных
    if (!newEvent.title || !newEvent.start_time || !newEvent.end_time) {
      return res.status(400).json({ error: 'Не все обязательные поля заполнены' })
    }

    // Читаем текущие данные
    const data = await fs.readFile(EVENTS_FILE, 'utf-8')
    let events = JSON.parse(data)

    // Добавляем новое событие
    events.push(newEvent)

    // Сохраняем обратно
    await fs.writeFile(
      EVENTS_FILE,
      JSON.stringify(events, null, 2),
      'utf-8'
    )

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

    // Читаем текущие данные
    const data = await fs.readFile(EVENTS_FILE, 'utf-8')
    let events = JSON.parse(data)

    // Фильтруем событие
    const filteredEvents = events.filter(e => e.id !== eventId)

    if (filteredEvents.length === events.length) {
      return res.status(404).json({ error: 'Событие не найдено' })
    }

    // Сохраняем обратно
    await fs.writeFile(
      EVENTS_FILE,
      JSON.stringify(filteredEvents, null, 2),
      'utf-8'
    )

    console.log(`✅ Удалено событие с ID: ${eventId}`)
    res.json({ success: true, message: 'Событие удалено' })
  } catch (error) {
    console.error('Ошибка удаления события:', error)
    res.status(500).json({ error: 'Ошибка удаления события' })
  }
})

app.listen(PORT, () => {
  console.log(`🚀 API сервер запущен на http://localhost:${PORT}`)
  console.log(`📁 Путь к данным: ${EVENTS_FILE}`)
})
