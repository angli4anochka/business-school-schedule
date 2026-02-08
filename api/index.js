import express from 'express'
import cors from 'cors'

const app = express()

// Middleware
app.use(cors())
app.use(express.json())

// GitHub configuration
const GITHUB_OWNER = 'angli4anochka'
const GITHUB_REPO = 'business-school-schedule'
const GITHUB_FILE_PATH = 'src/data/events.json'
const GITHUB_BRANCH = 'master'
const GITHUB_TOKEN = process.env.GITHUB_TOKEN

// Helper function to fetch file from GitHub
async function fetchFromGitHub() {
  const url = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${GITHUB_FILE_PATH}?ref=${GITHUB_BRANCH}`

  const response = await fetch(url, {
    headers: {
      'Authorization': `token ${GITHUB_TOKEN}`,
      'Accept': 'application/vnd.github.v3+json'
    }
  })

  if (!response.ok) {
    throw new Error(`GitHub API error: ${response.status}`)
  }

  const data = await response.json()
  const content = Buffer.from(data.content, 'base64').toString('utf-8')
  return {
    content: JSON.parse(content),
    sha: data.sha
  }
}

// Helper function to update file on GitHub
async function updateGitHub(events, sha) {
  const url = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${GITHUB_FILE_PATH}`

  const content = Buffer.from(JSON.stringify(events, null, 2)).toString('base64')

  const response = await fetch(url, {
    method: 'PUT',
    headers: {
      'Authorization': `token ${GITHUB_TOKEN}`,
      'Accept': 'application/vnd.github.v3+json',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      message: 'Update events via API',
      content: content,
      sha: sha,
      branch: GITHUB_BRANCH
    })
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(`GitHub API error: ${response.status} - ${JSON.stringify(error)}`)
  }

  return await response.json()
}

// GET - получить все события
app.get('/api/events', async (req, res) => {
  try {
    const { content } = await fetchFromGitHub()
    res.json(content)
  } catch (error) {
    console.error('Ошибка чтения данных:', error)
    res.status(500).json({ error: 'Ошибка чтения данных из GitHub' })
  }
})

// POST - сохранить все события
app.post('/api/events', async (req, res) => {
  try {
    const newEvents = req.body

    if (!Array.isArray(newEvents)) {
      return res.status(400).json({ error: 'Данные должны быть массивом' })
    }

    const { sha } = await fetchFromGitHub()
    await updateGitHub(newEvents, sha)

    console.log(`✅ Сохранено ${newEvents.length} событий в GitHub`)
    res.json({
      success: true,
      message: 'События успешно сохранены',
      count: newEvents.length
    })
  } catch (error) {
    console.error('Ошибка сохранения данных:', error)
    res.status(500).json({ error: 'Ошибка сохранения данных в GitHub' })
  }
})

// PUT - обновить одно событие
app.put('/api/events/:id', async (req, res) => {
  try {
    const eventId = req.params.id
    const updatedEvent = req.body

    const { content: events, sha } = await fetchFromGitHub()
    const index = events.findIndex(e => e.id === eventId)

    if (index === -1) {
      return res.status(404).json({ error: 'Событие не найдено' })
    }

    events[index] = updatedEvent
    await updateGitHub(events, sha)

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

    const { content: events, sha } = await fetchFromGitHub()
    events.push(newEvent)
    await updateGitHub(events, sha)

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

    const { content: events, sha } = await fetchFromGitHub()
    const filteredEvents = events.filter(e => e.id !== eventId)

    if (filteredEvents.length === events.length) {
      return res.status(404).json({ error: 'Событие не найдено' })
    }

    await updateGitHub(filteredEvents, sha)

    console.log(`✅ Удалено событие с ID: ${eventId}`)
    res.json({ success: true, message: 'Событие удалено' })
  } catch (error) {
    console.error('Ошибка удаления события:', error)
    res.status(500).json({ error: 'Ошибка удаления события' })
  }
})

export default app
