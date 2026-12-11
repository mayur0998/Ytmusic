const API = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')

function asArray(value) {
  return Array.isArray(value) ? value : []
}

async function request(path, options) {
  const res = await fetch(`${API}${path}`, options)
  const contentType = res.headers.get('content-type') || ''
  const isJson = contentType.includes('application/json')

  let data = {}
  if (isJson) {
    data = await res.json().catch(() => ({}))
  } else {
    const text = await res.text().catch(() => '')
    if (!res.ok) {
      throw new Error(text?.slice(0, 80) || `Request failed (${res.status})`)
    }
    throw new Error(
      'API returned non-JSON (is the serverless /api route deployed?). Redeploy with the api/ folder.',
    )
  }

  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`)
  }

  if (data !== null && typeof data === 'object' && data.error && !Array.isArray(data)) {
    const keys = Object.keys(data)
    if (keys.length === 1 || keys.every((k) => k === 'error' || k === 'name' || k === 'route')) {
      throw new Error(data.error)
    }
  }

  return data
}

export function getHealth() {
  return request('/health')
}

export async function getHome() {
  const data = await request('/home')
  if (!Array.isArray(data)) {
    throw new Error('Home feed is not an array — check /api/home and YTMUSIC_COOKIES on Vercel')
  }
  return data
}

export async function searchMusic(query, signal) {
  const q = encodeURIComponent(query)
  const data = await request(`/search?q=${q}`, { signal })
  return {
    mixed: asArray(data.mixed),
    songs: asArray(data.songs),
    albums: asArray(data.albums),
    term: query,
  }
}

export async function getSuggestions(query, signal) {
  const q = encodeURIComponent(query)
  const data = await request(`/search/suggestions?q=${q}`, { signal })
  return asArray(data)
}

export function getSong(videoId) {
  return request(`/song/${encodeURIComponent(videoId)}`)
}

export async function getAlbum(albumId) {
  const data = await request(`/album/${encodeURIComponent(albumId)}`)
  return {
    ...data,
    songs: asArray(data.songs),
  }
}

export async function getUpNext(videoId) {
  const data = await request(`/upnext/${encodeURIComponent(videoId)}`)
  return asArray(data)
}