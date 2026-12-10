import { lang } from '../lib/i18n'

export type Landmark = {
  id: string
  icon: string
  name: string
  x: number
  y: number
  what: Record<'en' | 'ko', string>
  here: Record<'en' | 'ko', string>
}

/** Permanent park attractions: each one is a Supabase feature SupaLand actually uses. */
export const LANDMARKS: Landmark[] = [
  {
    id: 'realtime',
    icon: '🎢',
    name: 'Realtime Coaster',
    x: 1220,
    y: 260,
    what: { en: 'Supabase Realtime: Presence, Broadcast and Postgres Changes over one websocket.', ko: 'Supabase Realtime: Presence·Broadcast·Postgres Changes를 웹소켓 하나로.' },
    here: { en: 'Every step, emote, speech bubble and the 🎆 group charge rides on Broadcast. Presence counts who is here.', ko: '걸음·이모트·말풍선·🎆 단체 충전은 Broadcast, 접속자 수는 Presence로.' },
  },
  {
    id: 'postgres',
    icon: '🐘',
    name: 'Postgres Plaza',
    x: 360,
    y: 250,
    what: { en: 'A full Postgres database with Row Level Security and triggers.', ko: 'RLS와 트리거가 있는 진짜 Postgres 데이터베이스.' },
    here: { en: 'Rides and cheers live in Postgres. RLS: one ride per builder, only you can edit yours. A trigger counts cheers so nobody can fake them.', ko: '놀이기구·응원은 Postgres에. RLS로 1인 1기구·본인만 수정, 응원 수는 트리거만 올려서 조작 불가.' },
  },
  {
    id: 'auth',
    icon: '🚪',
    name: 'Auth Gate',
    x: 470,
    y: 930,
    what: { en: 'Supabase Auth, including anonymous sign-ins.', ko: '익명 로그인까지 지원하는 Supabase Auth.' },
    here: { en: 'You walked in without signing up, yet you have a real auth.uid() that RLS trusts.', ko: '가입 없이 들어왔지만 RLS가 믿는 진짜 auth.uid()를 받았어요.' },
  },
  {
    id: 'changes',
    icon: '📡',
    name: 'Change Tower',
    x: 1250,
    y: 820,
    what: { en: 'Postgres Changes: database writes streamed to every client.', ko: 'Postgres Changes: DB 변경을 모든 화면으로 스트리밍.' },
    here: { en: 'When anyone opens a ride or gets a cheer, this tower beams it to every screen instantly.', ko: '누가 놀이기구를 세우거나 응원받으면 이 탑이 모든 화면에 즉시 전송해요.' },
  },
  {
    id: 'edge',
    icon: '🚀',
    name: 'Edge Rocket',
    x: 260,
    y: 720,
    what: { en: 'Edge Functions: server-side TypeScript close to users.', ko: 'Edge Functions: 사용자 가까이에서 도는 서버 TypeScript.' },
    here: { en: 'Not launched yet. The next ride we would build: AI-generated ride art.', ko: '아직 발사 전. 다음엔 AI가 놀이기구 그림을 그려주는 기능을 여기서.' },
  },
]

export function Landmarks({ onOpen }: { onOpen?: (l: Landmark) => void }) {
  return (
    <>
      {LANDMARKS.map((l) => (
        <button key={l.id} className="attraction landmark" style={{ left: l.x, top: l.y }} onClick={() => onOpen?.(l)}>
          <span className="attraction-icon" style={{ fontSize: 64 }}>
            {l.icon}
          </span>
          <span className="sign landmark-sign">{l.name}</span>
        </button>
      ))}
    </>
  )
}

export function LandmarkCard({ landmark: l, onClose }: { landmark: Landmark; onClose: () => void }) {
  return (
    <div className="modal" onClick={onClose}>
      <div className="card" onClick={(e) => e.stopPropagation()}>
        <div className="card-icon">{l.icon}</div>
        <h2>{l.name}</h2>
        <p className="by">{lang === 'ko' ? 'SupaLand 상설 시설 · Supabase 기능' : 'Park landmark · a Supabase feature'}</p>
        <p className="tagline">{l.what[lang]}</p>
        <p className="tagline landmark-here">{l.here[lang]}</p>
        <button className="link-btn" onClick={onClose}>
          {lang === 'ko' ? '닫기' : 'Close'}
        </button>
      </div>
    </div>
  )
}
