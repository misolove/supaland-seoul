import { useEffect, useState } from 'react'
import { supabase, type Attraction } from '../lib/supabase'
import { bump } from '../lib/stats'

/** Attractions live in Postgres; Postgres Changes keeps every screen in sync. */
export function useAttractions(onOpened: (a: Attraction) => void) {
  const [list, setList] = useState<Attraction[]>([])

  useEffect(() => {
    let alive = true
    supabase
      .from('attractions')
      .select('*')
      .order('created_at')
      .then(({ data }) => alive && data && setList(data as Attraction[]))

    const channel = supabase
      .channel('attractions-feed')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'attractions' }, (change) => {
        bump('db')
        if (change.eventType === 'DELETE') {
          const gone = (change.old as Attraction).id
          setList((l) => l.filter((a) => a.id !== gone))
          return
        }
        const row = change.new as Attraction
        setList((l) => [...l.filter((a) => a.id !== row.id), row])
        if (change.eventType === 'INSERT') onOpened(row)
      })
      .subscribe()

    return () => {
      alive = false
      supabase.removeChannel(channel)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return list
}

export async function myCheers(userId: string) {
  const { data } = await supabase.from('cheers').select('attraction_id').eq('fan', userId)
  return new Set((data ?? []).map((r) => r.attraction_id as string))
}
