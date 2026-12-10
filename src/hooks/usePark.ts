import { useCallback, useEffect, useRef, useState } from 'react'
import type { RealtimeChannel } from '@supabase/supabase-js'
import { supabase, distance, WALK_SPEED, type Guest } from '../lib/supabase'
import { bump } from '../lib/stats'

type Speech = { text: string; at: number }

/**
 * The live park: Presence says who is here, Broadcast carries footsteps and speech.
 * Nothing here touches the database, so it stays fast.
 */
type ParkEvents = {
  onFirework?: (attractionId: string) => void
  onJoin?: (nick: string, look: string) => void
  onSpeak?: (id: string, text: string) => void
  onCharge?: (id: string) => void
  /** big-screen spectator: listen to everything, never appear as a guest */
  watchOnly?: boolean
}

export function usePark(me: Guest | null, events: ParkEvents = {}) {
  const fireRef = useRef(events.onFirework)
  fireRef.current = events.onFirework
  const eventsRef = useRef(events)
  eventsRef.current = events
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
    const subscribedAt = Date.now()

    ch.on('presence', { event: 'sync' }, () => {
      bump('presence')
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
      .on('broadcast', { event: 'charge' }, ({ payload }) => {
        bump('broadcast')
        eventsRef.current.onCharge?.(payload.id)
      })
      .on('broadcast', { event: 'step' }, ({ payload }) => {
        bump('broadcast')
        setGuests((prev) => {
          const g = prev[payload.id]
          if (!g) return prev
          return { ...prev, [g.id]: { ...g, x: payload.x, y: payload.y, walk: distance(g, payload) / WALK_SPEED } }
        })
      })
      .on('presence', { event: 'join' }, ({ key, newPresences }) => {
        // the first sync replays everyone already here; only celebrate real arrivals
        if (key === me.id || Date.now() - subscribedAt < 2500) return
        const p = newPresences[newPresences.length - 1] as unknown as Guest | undefined
        if (p?.nick) eventsRef.current.onJoin?.(p.nick, p.look)
      })
      .on('broadcast', { event: 'firework' }, ({ payload }) => {
        bump('broadcast')
        fireRef.current?.(payload.attractionId)
      })
      .on('broadcast', { event: 'speak' }, ({ payload }) => {
        bump('broadcast')
        setSpeech((s) => ({ ...s, [payload.id]: { text: payload.text, at: Date.now() } }))
        eventsRef.current.onSpeak?.(payload.id, payload.text)
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED' && !eventsRef.current.watchOnly) ch.track({ id: me.id, nick: me.nick, look: me.look, x: me.x, y: me.y })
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
    eventsRef.current.onSpeak?.(id, text)
    channel.current?.send({ type: 'broadcast', event: 'speak', payload: { id, text } })
  }, [])

  const firework = useCallback((attractionId: string) => {
    fireRef.current?.(attractionId)
    channel.current?.send({ type: 'broadcast', event: 'firework', payload: { attractionId } })
  }, [])

  const charge = useCallback((id: string) => {
    eventsRef.current.onCharge?.(id)
    channel.current?.send({ type: 'broadcast', event: 'charge', payload: { id } })
  }, [])

  return { guests, speech, step, speak, firework, charge }
}
