import { useEffect, useRef, useState } from 'react'

interface Options {
  /** 0 disables the countdown. */
  seconds: number
  paused: boolean
  /** A new value restarts the countdown from zero. */
  resetKey: number
  onElapsed: () => void
}

/** The only timer of the app: drives both the progress line and the refresh. */
export function useAutoRefresh({ seconds, paused, resetKey, onElapsed }: Options) {
  const key = `${resetKey}:${seconds}`
  const elapsed = useRef({ key, ms: 0 })
  const callback = useRef(onElapsed)
  const [tick, setTick] = useState({ key, ms: 0 })

  useEffect(() => {
    callback.current = onElapsed
  })

  useEffect(() => {
    if (elapsed.current.key !== key) elapsed.current = { key, ms: 0 }
    if (!seconds || paused) return

    let last = Date.now()
    const id = setInterval(() => {
      const now = Date.now()
      elapsed.current.ms += now - last
      last = now
      setTick({ key, ms: elapsed.current.ms })
      if (elapsed.current.ms >= seconds * 1000) {
        clearInterval(id)
        callback.current()
      }
    }, 250)
    return () => clearInterval(id)
  }, [key, seconds, paused])

  const ms = tick.key === key ? tick.ms : 0
  return {
    progress: seconds ? Math.min(ms / (seconds * 1000), 1) : 0,
    remaining: seconds ? Math.max(Math.ceil(seconds - ms / 1000), 0) : 0,
  }
}
