import { useEffect } from 'react'
import { usePlayer } from '../context/PlayerContext'
import { useIsMobile } from '../hooks/useBreakpoint'
import { IconChevronDown } from './Icons'
import { ScrubBar, TransportControls, Visualizer } from './PlayerControls'

export function FullscreenPlayer() {
  const isMobile = useIsMobile()
  const {
    track,
    playerExpanded,
    setPlayerExpanded,
    playing,
    queue,
    queueIndex,
    playSongs,
    playNext,
  } = usePlayer()

  const upcoming = queue.length ? queue.slice(queueIndex + 1, queueIndex + 6) : []

  useEffect(() => {
    if (!playerExpanded) return undefined
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => {
      if (e.key === 'Escape') setPlayerExpanded(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [playerExpanded, setPlayerExpanded])

  if (!playerExpanded || !track) return null

  if (!isMobile) {
    return (
      <DesktopTheatre
        track={track}
        playing={playing}
        onClose={() => setPlayerExpanded(false)}
        onSkip={playNext}
      />
    )
  }

  return (
    <div className="fs-player fs-player--mobile" role="dialog" aria-modal="true" aria-label="Now playing">
      <div
        className="fs-bg"
        style={track.thumbnail ? { '--fs-art': `url("${track.thumbnail}")` } : undefined}
      />
      <div className="fs-noise" aria-hidden />

      <header className="fs-header glass-panel">
        <button
          type="button"
          className="fs-close"
          onClick={() => setPlayerExpanded(false)}
          aria-label="Minimize player"
        >
          <IconChevronDown />
        </button>
        <span className="fs-header-label">Now playing</span>
        <button type="button" className="fs-queue-chip" onClick={playNext}>
          Skip
        </button>
      </header>

      <div className="fs-body">
        <PreviewBox track={track} playing={playing} />

        <div className="fs-info glass-panel">
          <h2 className="fs-title">{track.title}</h2>
          <p className="fs-artist">{track.artist}</p>
          {track.album ? <p className="fs-album">{track.album}</p> : null}
          <Visualizer active={playing} />
        </div>

        <div className="fs-controls glass-panel">
          <ScrubBar large />
          <TransportControls size="lg" className="fs-transport" />
        </div>

        {upcoming.length > 0 && (
          <QueueBlock upcoming={upcoming} onPick={(i) => playSongs(queue, queueIndex + 1 + i)} />
        )}
      </div>
    </div>
  )
}

function DesktopTheatre({ track, playing, onClose, onSkip }) {
  return (
    <div className="theatre-backdrop" role="dialog" aria-modal="true" aria-label="Theatre player">
      <button type="button" className="theatre-scrim" onClick={onClose} aria-label="Close" />
      <div className="theatre-card glass-panel">
        <header className="theatre-head">
          <p className="spec-label">/theatre · view</p>
          <button type="button" className="fs-close" onClick={onClose} aria-label="Close">
            <IconChevronDown />
          </button>
        </header>
        <div className="theatre-grid">
          <PreviewBox track={track} playing={playing} large />
          <div className="theatre-side">
            <h2 className="fs-title theatre-title">{track.title}</h2>
            <p className="fs-artist">{track.artist}</p>
            {track.album ? <p className="fs-album">{track.album}</p> : null}
            <Visualizer active={playing} />
            <ScrubBar large />
            <TransportControls size="lg" className="fs-transport" />
            <button type="button" className="fs-queue-chip theatre-skip" onClick={onSkip}>
              Skip track
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function QueueBlock({ upcoming, onPick }) {
  return (
    <section className="fs-queue glass-panel">
      <h3>Up next</h3>
      <ul>
        {upcoming.map((t, i) => (
          <li key={t.videoId}>
            <button type="button" className="fs-queue-item" onClick={() => onPick(i)}>
              <span className="fs-queue-thumb">
                {t.thumbnail ? <img src={t.thumbnail} alt="" /> : <span className="thumb-fallback" />}
              </span>
              <span className="fs-queue-meta">
                <span className="fs-queue-title">{t.title}</span>
                <span className="fs-queue-artist">{t.artist}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

function PreviewBox({ track, playing, large }) {
  return (
    <div className={`fs-art-wrap ${large ? 'fs-art-wrap--lg' : ''} ${playing ? 'fs-art-wrap--playing' : ''}`}>
      <div className="fs-art-glow" aria-hidden />
      <div className="fs-art-frame glass-panel">
        {track.thumbnail ? (
          <img src={track.thumbnail} alt="" className="fs-art-img" />
        ) : (
          <span className="thumb-fallback lg" />
        )}
      </div>
    </div>
  )
}
