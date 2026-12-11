import { usePlayer } from '../context/PlayerContext'
import { IconExpand } from './Icons'
import { ScrubBar, TransportControls } from './PlayerControls'

export function NowPlaying() {
  const { track, setPlayerExpanded, playerExpanded } = usePlayer()

  if (!track) {
    return (
      <footer className="now-playing glass-bar empty">
        <p>Search or pick a song to start listening</p>
      </footer>
    )
  }

  return (
    <footer className={`now-playing glass-bar ${playerExpanded ? 'now-playing--hidden' : ''}`}>
      <button
        type="button"
        className="np-track np-track--btn"
        onClick={() => setPlayerExpanded(true)}
        aria-label="Open fullscreen player"
      >
        <span className="np-art">
          {track.thumbnail ? (
            <img src={track.thumbnail} alt="" />
          ) : (
            <span className="thumb-fallback" />
          )}
        </span>
        <span className="np-meta">
          <span className="np-title">{track.title}</span>
          <span className="np-artist">{track.artist}</span>
        </span>
      </button>

      <form className="np-controls" onSubmit={(e) => e.preventDefault()}>
        <TransportControls />
        <ScrubBar className="hide-narrow" />
      </form>

      <button
        type="button"
        className="np-expand glass-chip"
        onClick={() => setPlayerExpanded(true)}
        aria-label="Expand player"
      >
        <IconExpand />
      </button>
    </footer>
  )
}