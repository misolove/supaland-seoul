import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
)

export const PARK = { width: 1600, height: 1100 }
export const WALK_SPEED = 260 // px / s

export type Attraction = {
  id: string
  builder: string
  builder_name: string
  name: string
  tagline: string
  link: string | null
  icon: string
  pos_x: number
  pos_y: number
  cheer_count: number
  created_at: string
}

export type Guest = {
  id: string
  nick: string
  look: string
  x: number
  y: number
  /** seconds the CSS walk animation should take */
  walk: number
}

export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))
export const distance = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y)
