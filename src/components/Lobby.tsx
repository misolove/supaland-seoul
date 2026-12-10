import { t, lang, switchLang } from '../lib/i18n'
import type { Attraction } from '../lib/supabase'
import { useState } from 'react'

const ADJ = ['Sleepy', 'Turbo', 'Cosmic', 'Sneaky', 'Happy', 'Pixel', 'Spicy', 'Lucky', 'Fuzzy', 'Mighty']
const NOUN = ['Fox', 'Panda', 'Coder', 'Rocket', 'Tiger', 'Unicorn', 'Penguin', 'Koala', 'Bunny', 'Bot']
const funName = () => `${ADJ[Math.floor(Math.random() * ADJ.length)]} ${NOUN[Math.floor(Math.random() * NOUN.length)]}`

export const LOOKS = ['🦊', '🐼', '🐸', '🐯', '🐙', '🦄', '🐧', '🐨', '🦁', '🐰', '🤖', '👾']

const HOW = {
  en: [
    ['🦊', 'Pick an avatar', 'No sign-up, no photo. You get an anonymous Supabase Auth user.'],
    ['🚶', 'Walk around together', 'Tap anywhere to walk. Everyone sees you move, wave and talk live.'],
    ['🎢', 'Turn your project into a ride', 'Your Builder Day project opens as a ride on everyone’s map.'],
    ['🎉', 'Cheer other builders', 'Visit rides, open their project, cheer. Popular rides grow bigger.'],
  ],
  ko: [
    ['🦊', '아바타 고르기', '가입도 사진도 없이, 익명 Supabase Auth 사용자로 입장'],
    ['🚶', '함께 걷기', '아무 데나 탭하면 걸어가요. 이동·인사·말풍선이 모두에게 실시간으로'],
    ['🎢', '내 프로젝트를 놀이기구로', '오늘 만든 프로젝트가 모두의 지도에 놀이기구로 개장'],
    ['🎉', '다른 빌더 응원', '놀이기구에 들러 프로젝트를 열고 응원. 인기 기구는 점점 커져요'],
  ],
}

const STACK = [
  ['Realtime Presence', 'who is in the park'],
  ['Realtime Broadcast', 'footsteps, emotes, speech'],
  ['Postgres Changes', 'rides open live on every screen'],
  ['Anonymous Auth', 'instant entry, real auth.uid()'],
  ['Postgres + RLS', 'one ride per builder, cheers via trigger'],
]

type Props = { onEnter: (nick: string, look: string) => void; rides: Attraction[] }

export function Lobby({ onEnter, rides }: Props) {
  const [nick, setNick] = useState(funName)
  const [look, setLook] = useState(() => LOOKS[Math.floor(Math.random() * LOOKS.length)])

  return (
    <div className="lobby">
      <div className="lobby-card">
        <div className="lobby-logo">🎡</div>
        <h1>SupaLand</h1>
        <p className="lobby-sub">{t('tagline')}</p>
        <p className="lobby-slogan">Don't just attend. Play together.</p>
        <div className="picker">
          {LOOKS.map((l) => (
            <button key={l} type="button" className={l === look ? 'on' : ''} onClick={() => setLook(l)} aria-label={`아바타 ${l}`}>
              {l}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const n = nick.trim().slice(0, 24)
            if (n) onEnter(n, look)
          }}
        >
          <input value={nick} onFocus={(e) => e.target.select()} maxLength={24} onChange={(e) => setNick(e.target.value)} placeholder={t('nickPlaceholder')} />
          <button type="submit" disabled={!nick.trim()}>
            {t('enter')}
          </button>
        </form>
        <p className="hint">{t('lobbyHint')}</p>
        <button type="button" className="link-btn" onClick={switchLang}>{lang === 'ko' ? 'English' : '한국어'}</button>
      </div>

      <section className="lobby-section">
        <h2>{lang === 'ko' ? '이렇게 놀아요' : 'How it works'}</h2>
        <div className="how">
          {HOW[lang].map(([icon, title, body]) => (
            <div key={title} className="how-item">
              <span className="how-icon">{icon}</span>
              <b>{title}</b>
              <span>{body}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="lobby-section">
        <h2>{lang === 'ko' ? `지금 운영 중인 놀이기구 ${rides.length}개` : `${rides.length} ride${rides.length === 1 ? "" : "s"} open now`}</h2>
        {rides.length === 0 ? (
          <p className="dim">{t('empty2')}</p>
        ) : (
          <div className="ride-strip">
            {rides.slice(-12).map((r) => (
              <span key={r.id} className="ride-chip">
                {r.icon} {r.name} <small>🎉{r.cheer_count}</small>
              </span>
            ))}
          </div>
        )}
      </section>

      <section className="lobby-section">
        <h2>Built on Supabase</h2>
        <div className="stack">
          {STACK.map(([name, what]) => (
            <div key={name} className="stack-item">
              <b>{name}</b>
              <span>{what}</span>
            </div>
          ))}
        </div>
        <p className="dim small">Built live at Supabase Builder Day × Devin: Seoul · Claude Code + Devin · Unofficial fan project</p>
      </section>
    </div>
  )
}
