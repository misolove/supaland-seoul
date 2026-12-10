import { t, lang, switchLang } from '../lib/i18n'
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
          <input autoFocus value={nick} maxLength={24} onChange={(e) => setNick(e.target.value)} placeholder={t('nickPlaceholder')} />
          <button type="submit" disabled={!nick.trim()}>
            {t('enter')}
          </button>
        </form>
        <p className="hint">{t('lobbyHint')}</p>
        <button type="button" className="link-btn" onClick={switchLang}>{lang === 'ko' ? 'English' : '한국어'}</button>
      </div>
    </div>
  )
}
