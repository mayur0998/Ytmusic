import cors from 'cors'
import express from 'express'
import YTMusic from 'ytmusic-api'

const PORT = Number(process.env.PORT) || 3001
const app = express()
const ytmusic = new YTMusic()

let apiReady = false
let initError = null

async function initYtmusic() {
  const options = {}
  if (process.env.YTMUSIC_COOKIES) {
    options.cookies = process.env.YTMUSIC_COOKIES
  }
  if (process.env.YTMUSIC_GL) options.GL = process.env.YTMUSIC_GL
  if (process.env.YTMUSIC_HL) options.HL = process.env.YTMUSIC_HL
  await ytmusic.initialize(options)
  apiReady = true
}

initYtmusic().catch((err) => {
  initError = err.message || String(err)
  console.error('YTMusic init failed:', err)
})

app.use(cors())
app.use(express.json())

function readyMiddleware(req, res, next) {
  if (initError) {
    return res.status(503).json({ error: 'Music API failed to start', detail: initError })
  }
  if (!apiReady) {
    return res.status(503).json({ error: 'Music API is still starting' })
  }
  next()
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: apiReady, error: initError, signedIn: Boolean(process.env.YTMUSIC_COOKIES) })
})

app.get('/api/home', readyMiddleware, async (_req, res, next) => {
  try {
    const sections = await ytmusic.getHomeSections()
    res.json(sections)
  } catch (e) {
    next(e)
  }
})

app.get('/api/search/suggestions', readyMiddleware, async (req, res, next) => {
  try {
    const q = String(req.query.q || '').trim()
    if (!q) return res.json([])
    const suggestions = await ytmusic.getSearchSuggestions(q)
    res.json(suggestions)
  } catch (e) {
    next(e)
  }
})

app.get('/api/search', readyMiddleware, async (req, res, next) => {
  try {
    const q = String(req.query.q || '').trim()
    if (!q) return res.status(400).json({ error: 'Missing query' })
    const limit = Math.min(Number(req.query.limit) || 25, 50)
    const [mixed, songs, albums] = await Promise.all([
      ytmusic.search(q),
      ytmusic.searchSongs(q, { limit }),
      ytmusic.searchAlbums(q, { limit: 12 }),
    ])
    res.json({ mixed, songs, albums })
  } catch (e) {
    next(e)
  }
})

app.get('/api/song/:videoId', readyMiddleware, async (req, res, next) => {
  try {
    const song = await ytmusic.getSong(req.params.videoId)
    res.json(song)
  } catch (e) {
    next(e)
  }
})

app.get('/api/album/:albumId', readyMiddleware, async (req, res, next) => {
  try {
    const album = await ytmusic.getAlbum(req.params.albumId)
    res.json(album)
  } catch (e) {
    next(e)
  }
})

app.get('/api/playlist/:playlistId', readyMiddleware, async (req, res, next) => {
  try {
    const playlist = await ytmusic.getPlaylist(req.params.playlistId)
    res.json(playlist)
  } catch (e) {
    next(e)
  }
})

app.get('/api/upnext/:videoId', readyMiddleware, async (req, res, next) => {
  try {
    const upNext = await ytmusic.getUpNexts(req.params.videoId)
    res.json(upNext)
  } catch (e) {
    next(e)
  }
})

app.use((err, _req, res, _next) => {
  console.error(err)
  const status = err.status ?? 500
  res.status(status).json({
    error: err.message || 'Request failed',
    name: err.name,
  })
})

app.listen(PORT, () => {
  console.log(`YTMusic API server http://localhost:${PORT}`)
})