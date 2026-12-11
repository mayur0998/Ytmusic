import { formatDuration, bestThumbnail } from '../lib/media'
import { IconPlay } from './Icons'

export function TrackRow({ song, index, active, onPlay }) {
  const thumb = bestThumbnail(song.thumbnails)
  const artist = song.artist?.name || song.artists?.map((a) => a.name).join(', ')

  return (
    <button
      type="button"
      className={`track-row ${active ? 'active' : ''}`}
      onClick={() => onPlay(song)}
    >
      <span className="track-index">{index != null ? index + 1 : <IconPlay className="tiny-play" />}</span>
      <span className="track-thumb">
        {thumb ? <img src={thumb} alt="" loading="lazy" /> : <span className="thumb-fallback" />}
      </span>
      <span className="track-meta">
        <span className="track-title">
          {song.name}
          {song.explicit ? <span className="explicit">E</span> : null}
        </span>
        <span className="track-artist">{artist}</span>
      </span>
      <span className="track-album hide-mobile">{song.album?.name ?? '—'}</span>
      <span className="track-dur">{formatDuration(song.duration)}</span>
    </button>
  )
}