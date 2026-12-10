import { useEffect, useState } from 'react'

/** Live counters of what Supabase Realtime is doing on this screen. */
const stats = { broadcast: 0, presence: 0, db: 0 }

export function bump(kind: keyof typeof stats) {
  stats[kind]++
}

export function useRealtimeStats() {
  const [snap, setSnap] = useState({ ...stats })
  useEffect(() => {
    const t = setInterval(() => setSnap({ ...stats }), 500)
    return () => clearInterval(t)
  }, [])
  return snap
}
