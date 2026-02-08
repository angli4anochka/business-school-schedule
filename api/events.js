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

export default async function handler(req, res) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  try {
    if (req.method === 'GET') {
      // GET - получить все события
      const { content } = await fetchFromGitHub()
      return res.status(200).json(content)
    }

    if (req.method === 'POST') {
      // POST - сохранить все события
      const newEvents = req.body

      if (!Array.isArray(newEvents)) {
        return res.status(400).json({ error: 'Данные должны быть массивом' })
      }

      const { sha } = await fetchFromGitHub()
      await updateGitHub(newEvents, sha)

      console.log(`✅ Сохранено ${newEvents.length} событий в GitHub`)
      return res.status(200).json({
        success: true,
        message: 'События успешно сохранены',
        count: newEvents.length
      })
    }

    return res.status(405).json({ error: 'Method not allowed' })
  } catch (error) {
    console.error('API Error:', error)
    return res.status(500).json({ error: error.message })
  }
}
