import { useCallback, useEffect, useRef, useState } from 'react'
import type { RealtimeChannel } from '@supabase/supabase-js'
import { supabase, distance, WALK_SPEED, type Guest } from '../lib/supabase'

type Speech = { text: string; at: number }

/**
 * The live park: Presence says who is here, Broadcast carries footsteps and speech.
 * Nothing here touches the database, so it stays fast.
 */
export function usePark(me: Guest | null, onFirework?: (attractionId: string) => void) {
  const fireRef = useRef(onFirework)
  fireRef.current = onFirework
  const [guests, setGuests] = useState<Record<string, Guest>>({})
  const [speech, setSpeech] = useState<Record<string, Speech>>({})
  const channel = useRef<RealtimeChannel | null>(null)
  const meId = me?.id

  useEffect(() => {
    if (!me) return
    const ch = supabase.channel('park:seoul', {
      config: { presence: { key: me.id }, broadcast: { self: false } },
    })
    channel.current = ch

    ch.on('presence', { event: 'sync' }, () => {
      const state = ch.presenceState<Omit<Guest, 'walk'>>()
      setGuests((prev) => {
        const next: Record<string, Guest> = {}
        for (const [id, metas] of Object.entries(state)) {
          if (id === me.id) continue
          const latest = metas[metas.length - 1]
          next[id] = prev[id] ?? { ...latest, id, walk: 0 }
        }
        return next
      })
    })
      .on('broadcast', { event: 'step' }, ({ payload }) => {
        setGuests((prev) => {
          const g = prev[payload.id]
          if (!g) return prev
          return { ...prev, [g.id]: { ...g, x: payload.x, y: payload.y, walk: distance(g, payload) / WALK_SPEED } }
        })
      })
      .on('broadcast', { event: 'firework' }, ({ payload }) => fireRef.current?.(payload.attractionId))
      .on('broadcast', { event: 'speak' }, ({ payload }) => {
        setSpeech((s) => ({ ...s, [payload.id]: { text: payload.text, at: Date.now() } }))
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') ch.track({ id: me.id, nick: me.nick, look: me.look, x: me.x, y: me.y })
      })

    return () => {
      supabase.removeChannel(ch)
      channel.current = null
    }
    // only reconnect when identity changes, not on every step
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meId, me?.nick, me?.look])

  // speech bubbles fade after 5s
  useEffect(() => {
    const t = setInterval(() => {
      setSpeech((s) => {
        const now = Date.now()
        const kept = Object.entries(s).filter(([, v]) => now - v.at < 5000)
        return kept.length === Object.keys(s).length ? s : Object.fromEntries(kept)
      })
    }, 1000)
    return () => clearInterval(t)
  }, [])

  const step = useCallback((g: Guest) => {
    channel.current?.send({ type: 'broadcast', event: 'step', payload: { id: g.id, x: g.x, y: g.y } })
    channel.current?.track({ id: g.id, nick: g.nick, look: g.look, x: g.x, y: g.y })
  }, [])

  const speak = useCallback((id: string, text: string) => {
    setSpeech((s) => ({ ...s, [id]: { text, at: Date.now() } }))
    channel.current?.send({ type: 'broadcast', event: 'speak', payload: { id, text } })
  }, [])

  const firework = useCallback((attractionId: string) => {
    fireRef.current?.(attractionId)
    channel.current?.send({ type: 'broadcast', event: 'firework', payload: { attractionId } })
  }, [])

  return { guests, speech, step, speak, firework }
}
