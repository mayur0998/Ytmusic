import { getHealthPayload, getYTMusic } from './ytmusic-client.js'

/**
 * @param {string} routePath e.g. "health", "search", "album/OLAK5uy_..."
 * @param {Record<string, string | string[] | undefined>} query
 */
export async function handleApiRoute(routePath, query = {}) {
  const route = String(routePath || '')
    .replace(/^\/+/, '')
    .replace(/\/+$/, '')

  const q = (key) => {
    const v = query[key]
    return String(Array.isArray(v) ? v[0] : v || '').trim()
  }

  if (route === 'health' || route === '') {
    return { status: 200, body: getHealthPayload() }
  }

  try {
    const ytmusic = await getYTMusic()

    if (route === 'home') {
      const sections = await ytmusic.getHomeSections()
      return { status: 200, body: sections }
    }

    if (route === 'search/suggestions') {
      const term = q('q')
      if (!term) return { status: 200, body: [] }
      const suggestions = await ytmusic.getSearchSuggestions(term)
      return { status: 200, body: suggestions }
    }

    if (route === 'search') {
      const term = q('q')
      if (!term) return { status: 400, body: { error: 'Missing query' } }
      const limit = Math.min(Number(q('limit')) || 25, 50)
      const [mixed, songs, albums] = await Promise.all([
        ytmusic.search(term),
        ytmusic.searchSongs(term, { limit }),
        ytmusic.searchAlbums(term, { limit: 12 }),
      ])
      return { status: 200, body: { mixed, songs, albums } }
    }

    if (route.startsWith('song/')) {
      const videoId = decodeURIComponent(route.slice(5))
      const song = await ytmusic.getSong(videoId)
      return { status: 200, body: song }
    }

    if (route.startsWith('album/')) {
      const albumId = decodeURIComponent(route.slice(6))
      const album = await ytmusic.getAlbum(albumId)
      return { status: 200, body: album }
    }

    if (route.startsWith('playlist/')) {
      const playlistId = decodeURIComponent(route.slice(9))
      const playlist = await ytmusic.getPlaylist(playlistId)
      return { status: 200, body: playlist }
    }

    if (route.startsWith('upnext/')) {
      const videoId = decodeURIComponent(route.slice(7))
      const upNext = await ytmusic.getUpNexts(videoId)
      return { status: 200, body: upNext }
    }

    return { status: 404, body: { error: 'Not found', route } }
  } catch (err) {
    const status = err.status ?? 500
    return {
      status,
      body: {
        error: err.message || 'Request failed',
        name: err.name,
      },
    }
  }
}