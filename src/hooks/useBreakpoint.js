import { useEffect, useState } from 'react'

const DESKTOP_MIN = 900

export function useIsMobile() {
  const query = `(max-width: ${DESKTOP_MIN - 1}px)`

  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(query).matches : false,
  )

  useEffect(() => {
    const mq = window.matchMedia(query)
    const update = () => setIsMobile(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  return isMobile
}

export { DESKTOP_MIN }