import { formatDuration } from '../lib/media'
import { usePlayer } from '../context/PlayerContext'
import { IconPause, IconPlay, IconSkipNext, IconSkipPrev } from './Icons'

export function ScrubBar({ className = '', large = false }) {
  const { currentTime, duration, seek, track } = usePlayer()
  const total = duration || track?.duration || 1
  const progress = total > 0 ? (currentTime / total) * 100 : 0

  return (
    <div className={`scrub-wrap ${large ? 'scrub-wrap--lg' : ''} ${className}`}>
      <span className="time">{formatDuration(currentTime)}</span>
      <input
        type="range"
        min={0}
        max={total}
        step={0.5}
        value={currentTime}
        onChange={(e) => seek(Number(e.target.value))}
        className={`scrub ${large ? 'scrub--lg' : ''}`}
        style={{ '--progress': `${progress}%` }}
        aria-label="Seek"
      />
      <span className="time">{formatDuration(total)}</span>
    </div>
  )
}

export function TransportControls({ size = 'md', className = '' }) {
  const { playing, toggle, playNext, playPrev, ready } = usePlayer()
  const fabClass = size === 'lg' ? 'play-fab play-fab--lg' : 'play-fab'
  const btnClass = size === 'lg' ? 'icon-btn icon-btn--lg' : 'icon-btn'

  return (
    <div className={`np-buttons ${className}`}>
      <button type="button" className={btnClass} onClick={playPrev} aria-label="Previous">
        <IconSkipPrev />
      </button>
      <button
        type="button"
        className={fabClass}
        onClick={toggle}
        disabled={!ready}
        aria-label={playing ? 'Pause' : 'Play'}
      >
        {playing ? <IconPause /> : <IconPlay />}
      </button>
      <button type="button" className={btnClass} onClick={playNext} aria-label="Next">
        <IconSkipNext />
      </button>
    </div>
  )
}

export function Visualizer({ active }) {
  return (
    <div className={`viz ${active ? 'viz--on' : ''}`} aria-hidden>
      {Array.from({ length: 5 }).map((_, i) => (
        <span key={i} style={{ '--i': i }} />
      ))}
    </div>
  )
}