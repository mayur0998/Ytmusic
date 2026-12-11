const API = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')

async function request(path, options) {
  const res = await fetch(`${API}${path}`, options)
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`)
  }
  return data
}

export function getHealth() {
  return request('/health')
}

export function getHome() {
  return request('/home')
}

export function searchMusic(query, signal) {
  const q = encodeURIComponent(query)
  return request(`/search?q=${q}`, { signal })
}

export function getSuggestions(query, signal) {
  const q = encodeURIComponent(query)
  return request(`/search/suggestions?q=${q}`, { signal })
}

export function getSong(videoId) {
  return request(`/song/${encodeURIComponent(videoId)}`)
}

export function getAlbum(albumId) {
  return request(`/album/${encodeURIComponent(albumId)}`)
}

export function getUpNext(videoId) {
  return request(`/upnext/${encodeURIComponent(videoId)}`)
}