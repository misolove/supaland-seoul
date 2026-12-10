import { useState } from 'react'

export const LOOKS = ['🦊', '🐼', '🐸', '🐯', '🐙', '🦄', '🐧', '🐨', '🦁', '🐰', '🤖', '👾']

export function Lobby({ onEnter }: { onEnter: (nick: string, look: string) => void }) {
  const [nick, setNick] = useState('')
  const [look, setLook] = useState(() => LOOKS[Math.floor(Math.random() * LOOKS.length)])

  return (
    <div className="lobby">
      <div className="lobby-card">
        <div className="lobby-logo">🎡</div>
        <h1>SupaLand</h1>
        <p className="lobby-sub">오늘 만든 프로젝트가 놀이기구가 되는 실시간 놀이공원</p>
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
          <input autoFocus value={nick} maxLength={24} onChange={(e) => setNick(e.target.value)} placeholder="닉네임 (실명 아니어도 OK)" />
          <button type="submit" disabled={!nick.trim()}>
            입장하기 →
          </button>
        </form>
        <p className="hint">사진 없이 아바타만 써요 · 가입 없이 익명 입장</p>
      </div>
    </div>
  )
}
