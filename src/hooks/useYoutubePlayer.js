import { useCallback, useEffect, useRef, useState } from 'react'

let ytApiPromise = null

function loadYoutubeApi() {
  if (typeof window === 'undefined') return Promise.resolve(null)
  if (window.YT?.Player) return Promise.resolve(window.YT)
  if (ytApiPromise) return ytApiPromise

  ytApiPromise = new Promise((resolve) => {
    const prev = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      prev?.()
      resolve(window.YT)
    }
    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      const tag = document.createElement('script')
      tag.src = 'https://www.youtube.com/iframe_api'
      tag.async = true
      document.body.appendChild(tag)
    }
  })
  return ytApiPromise
}

export function useYoutubePlayer(containerId = 'yt-player-host', { onEnded } = {}) {
  const playerRef = useRef(null)
  const onEndedRef = useRef(onEnded)
  onEndedRef.current = onEnded
  const [ready, setReady] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [videoId, setVideoIdState] = useState(null)

  useEffect(() => {
    let cancelled = false
    let interval

    loadYoutubeApi().then((YT) => {
      if (cancelled || !YT) return

      playerRef.current = new YT.Player(containerId, {
        height: '0',
        width: '0',
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
        },
        events: {
          onReady: () => {
            if (!cancelled) setReady(true)
          },
          onStateChange: (e) => {
            const isPlaying = e.data === YT.PlayerState.PLAYING
            setPlaying(isPlaying)
            if (isPlaying && !interval) {
              interval = window.setInterval(() => {
                const p = playerRef.current
                if (p?.getCurrentTime) {
                  setCurrentTime(p.getCurrentTime())
                  setDuration(p.getDuration() || 0)
                }
              }, 400)
            }
            if (e.data === YT.PlayerState.PAUSED || e.data === YT.PlayerState.ENDED) {
              if (interval) {
                clearInterval(interval)
                interval = undefined
              }
            }
            if (e.data === YT.PlayerState.ENDED) {
              setPlaying(false)
              onEndedRef.current?.()
            }
          },
        },
      })
    })

    return () => {
      cancelled = true
      if (interval) clearInterval(interval)
      playerRef.current?.destroy?.()
      playerRef.current = null
    }
  }, [containerId])

  const load = useCallback(
    (id, autoplay = true) => {
      setVideoIdState(id)
      const p = playerRef.current
      if (!p?.loadVideoById) return
      if (autoplay) {
        p.loadVideoById(id)
      } else {
        p.cueVideoById(id)
      }
    },
    [],
  )

  const play = useCallback(() => playerRef.current?.playVideo?.(), [])
  const pause = useCallback(() => playerRef.current?.pauseVideo?.(), [])
  const toggle = useCallback(() => {
    if (playing) pause()
    else play()
  }, [playing, play, pause])

  const seek = useCallback((seconds) => {
    playerRef.current?.seekTo?.(seconds, true)
    setCurrentTime(seconds)
  }, [])

  return {
    ready,
    playing,
    currentTime,
    duration,
    videoId,
    load,
    play,
    pause,
    toggle,
    seek,
  }
}