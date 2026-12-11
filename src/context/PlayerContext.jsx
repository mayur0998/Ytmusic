import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { getUpNext } from '../lib/api'
import { trackFromSong } from '../lib/media'
import { useIsMobile } from '../hooks/useBreakpoint'
import { useYoutubePlayer } from '../hooks/useYoutubePlayer'

const PlayerContext = createContext(null)

export function PlayerProvider({ children }) {
  const [track, setTrack] = useState(null)
  const [queue, setQueue] = useState([])
  const [queueIndex, setQueueIndex] = useState(0)
  const [playerExpanded, setPlayerExpanded] = useState(false)
  const isMobile = useIsMobile()

  const playNextRef = useRef(() => {})
  const yt = useYoutubePlayer('yt-player-host', {
    onEnded: () => playNextRef.current(),
  })

  const playTrack = useCallback(
    (nextTrack, { queue: newQueue, startIndex = 0 } = {}) => {
      setTrack(nextTrack)
      if (newQueue?.length) {
        setQueue(newQueue)
        setQueueIndex(startIndex)
      }
      if (yt.ready && nextTrack?.videoId) {
        yt.load(nextTrack.videoId, true)
      }
      setPlayerExpanded(isMobile)
    },
    [yt, isMobile],
  )

  const playSong = useCallback(
    (song, options) => {
      playTrack(trackFromSong(song), options)
    },
    [playTrack],
  )

  const playSongs = useCallback(
    (songs, startIndex = 0) => {
      const tracks = songs.map(trackFromSong)
      playTrack(tracks[startIndex], { queue: tracks, startIndex })
    },
    [playTrack],
  )

  const playNext = useCallback(() => {
    if (!queue.length) return
    const next = (queueIndex + 1) % queue.length
    setQueueIndex(next)
    const t = queue[next]
    setTrack(t)
    if (yt.ready && t?.videoId) yt.load(t.videoId, true)
  }, [queue, queueIndex, yt])

  playNextRef.current = playNext

  const playPrev = useCallback(() => {
    if (yt.currentTime > 3) {
      yt.seek(0)
      return
    }
    if (!queue.length) return
    const prev = queueIndex <= 0 ? queue.length - 1 : queueIndex - 1
    setQueueIndex(prev)
    const t = queue[prev]
    setTrack(t)
    if (yt.ready && t?.videoId) yt.load(t.videoId, true)
  }, [queue, queueIndex, yt])

  useEffect(() => {
    if (yt.ready && track?.videoId && yt.videoId !== track.videoId) {
      yt.load(track.videoId, true)
    }
  }, [yt.ready, track?.videoId, yt.load, yt.videoId])

  const extendQueueFromUpNext = useCallback(async (videoId) => {
    try {
      const songs = await getUpNext(videoId)
      if (!Array.isArray(songs) || !songs.length) return
      const tracks = songs.map(trackFromSong)
      setQueue((q) => (q.length ? q : tracks))
    } catch {
      /* optional */
    }
  }, [])

  const value = useMemo(
    () => ({
      track,
      queue,
      queueIndex,
      ...yt,
      playTrack,
      playSong,
      playSongs,
      playNext,
      playPrev,
      extendQueueFromUpNext,
      playerExpanded,
      setPlayerExpanded,
    }),
    [
      track,
      queue,
      queueIndex,
      yt,
      playTrack,
      playSong,
      playSongs,
      playNext,
      playPrev,
      extendQueueFromUpNext,
      playerExpanded,
    ],
  )

  return (
    <PlayerContext.Provider value={value}>
      {children}
      <div id="yt-player-host" className="yt-host" aria-hidden="true" />
    </PlayerContext.Provider>
  )
}

export function usePlayer() {
  const ctx = useContext(PlayerContext)
  if (!ctx) throw new Error('usePlayer must be used within PlayerProvider')
  return ctx
}