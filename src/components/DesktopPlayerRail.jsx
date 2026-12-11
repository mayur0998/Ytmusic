import { usePlayer } from '../context/PlayerContext'
import { IconExpand } from './Icons'
import { ScrubBar, TransportControls, Visualizer } from './PlayerControls'

export function DesktopPlayerRail() {
  const { track, playing, setPlayerExpanded, queue, queueIndex, playSongs } = usePlayer()

  if (!track) {
    return (
      <aside className="player-rail player-rail--empty glass-panel" aria-label="Player">
        <p className="rail-empty-text">Pick a song to see artwork and controls here.</p>
      </aside>
    )
  }

  const upcoming = queue.length ? queue.slice(queueIndex + 1, queueIndex + 5) : []

  return (
    <aside className="player-rail glass-panel" aria-label="Now playing">
      <div className="rail-art-wrap">
        <div className={`rail-art ${playing ? 'rail-art--live' : ''}`}>
          {track.thumbnail ? <img src={track.thumbnail} alt="" /> : <span className="thumb-fallback lg" />}
        </div>
        <Visualizer active={playing} />
      </div>

      <div className="rail-meta">
        <p className="spec-label">/now · playing</p>
        <h2 className="rail-title">{track.title}</h2>
        <p className="rail-artist">{track.artist}</p>
        {track.album ? <p className="rail-album">{track.album}</p> : null}
      </div>

      <ScrubBar large className="rail-scrub" />
      <TransportControls size="lg" className="rail-transport" />

      <button type="button" className="rail-expand-btn" onClick={() => setPlayerExpanded(true)}>
        <IconExpand />
        Theatre view
      </button>

      {upcoming.length > 0 && (
        <div className="rail-queue">
          <p className="spec-label">/queue · next</p>
          <ul>
            {upcoming.map((t, i) => (
              <li key={t.videoId}>
                <button type="button" onClick={() => playSongs(queue, queueIndex + 1 + i)}>
                  <span className="rail-q-thumb">
                    {t.thumbnail ? <img src={t.thumbnail} alt="" /> : <span className="thumb-fallback" />}
                  </span>
                  <span className="rail-q-text">
                    <span>{t.title}</span>
                    <span>{t.artist}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  )
}