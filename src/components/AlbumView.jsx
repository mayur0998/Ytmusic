import { useEffect, useState } from 'react'
import { getAlbum } from '../lib/api'
import { bestThumbnail, formatDuration } from '../lib/media'
import { usePlayer } from '../context/PlayerContext'
import { IconChevronLeft, IconPlay } from './Icons'
import { AlbumViewSkeleton } from './Skeleton'
import { TrackRow } from './TrackRow'

export function AlbumView({ albumId, preview, onBack }) {
  const { playSongs, track } = usePlayer()
  const [album, setAlbum] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!albumId) return
    setLoading(true)
    setError(null)
    getAlbum(albumId)
      .then(setAlbum)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [albumId])

  const art = album ? bestThumbnail(album.thumbnails) : bestThumbnail(preview?.thumbnails)
  const title = album?.name ?? preview?.name ?? 'Album'
  const artist =
    album?.artists?.map((a) => a.name).join(', ') ||
    preview?.artists?.map((a) => a.name).join(', ')

  const songs = album?.songs ?? []

  return (
    <div className="album-view">
      <button type="button" className="back-btn" onClick={onBack}>
        <IconChevronLeft />
        Back
      </button>

      {loading && <AlbumViewSkeleton />}
      {error && !loading && <p className="state-msg error">{error}</p>}

      {!loading && !error && (
        <>
          <header className="album-hero">
            <div className="album-hero-art">
              {art ? <img src={art} alt="" /> : <span className="thumb-fallback lg" />}
            </div>
            <div className="album-hero-text">
              <p className="eyebrow">Album</p>
              <h1>{title}</h1>
              <p className="album-hero-artist">{artist}</p>
              {album?.year ? <p className="album-year">{album.year}</p> : null}
              {songs.length > 0 && (
                <button type="button" className="primary-btn" onClick={() => playSongs(songs, 0)}>
                  <IconPlay />
                  Play album
                </button>
              )}
            </div>
          </header>

          <div className="track-list album-tracks">
            {songs.map((song, i) => (
              <TrackRow
                key={song.videoId}
                song={song}
                index={i}
                active={track?.videoId === song.videoId}
                onPlay={() => playSongs(songs, i)}
              />
            ))}
          </div>
          {songs.length > 0 && (
            <p className="album-total">
              {songs.length} tracks · {formatDuration(songs.reduce((a, s) => a + (s.duration || 0), 0))}
            </p>
          )}
        </>
      )}
    </div>
  )
}