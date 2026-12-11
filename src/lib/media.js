export function bestThumbnail(thumbnails) {
  if (!thumbnails?.length) return ''
  return thumbnails.reduce((best, t) => (t.width > best.width ? t : best)).url
}

export function formatDuration(seconds) {
  if (seconds == null || Number.isNaN(seconds)) return '—'
  const s = Math.floor(Number(seconds))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
  }
  return `${m}:${String(sec).padStart(2, '0')}`
}

export function trackFromSong(song) {
  return {
    videoId: song.videoId,
    title: song.name,
    artist: song.artist?.name || song.artists?.map((a) => a.name).join(', ') || 'Unknown',
    album: song.album?.name ?? null,
    albumId: song.album?.albumId ?? null,
    duration: song.duration ?? null,
    thumbnails: song.thumbnails,
    thumbnail: bestThumbnail(song.thumbnails),
    explicit: Boolean(song.explicit),
  }
}