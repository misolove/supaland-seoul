import { t, lang, switchLang, openedNotice, QUICK_LINES } from './lib/i18n'
import { useEffect, useMemo, useRef, useState } from 'react'
import { supabase, clamp, distance, PARK, WALK_SPEED, type Attraction, type Guest } from './lib/supabase'
import { useAttractions, myCheers } from './hooks/useAttractions'
import { usePark } from './hooks/usePark'
import { Lobby } from './components/Lobby'
import { Avatar } from './components/Avatar'
import { BuildSheet } from './components/BuildSheet'
import { AttractionCard } from './components/AttractionCard'
import { ParkStaff } from './components/Npc'
import { Landmarks, LandmarkCard, type Landmark } from './components/Landmarks'
import { Decor } from './components/Decor'
import { Ambient } from './components/Ambient'
import { InviteQR } from './components/InviteQR'
import { Fireworks, type Burst } from './components/Fireworks'
import { BigPanel } from './components/BigPanel'
import { useRealtimeStats } from './lib/stats'

const CHARGE_GOAL = 4
const CHARGE_WINDOW = 12000
import './App.css'

const EMOTES = ['👋', '🎉', '💃', '🙌', '❤️', '🔥']
const PROFILE_KEY = 'supaland:profile'

function savedProfile(): { nick: string; look: string } | null {
  try {
    return JSON.parse(localStorage.getItem(PROFILE_KEY) ?? 'null')
  } catch {
    return null
  }
}

const SCREEN = new URLSearchParams(location.search).has('screen')
const SCREEN_ID = `screen-${Math.random().toString(36).slice(2, 8)}`

export default function App() {
  const [userId, setUserId] = useState<string | null>(null)
  const [profile, setProfile] = useState(savedProfile)
  const [me, setMe] = useState<Guest | null>(() => (SCREEN ? { id: SCREEN_ID, nick: 'screen', look: '📺', x: 0, y: 0, walk: 0 } : null))
  const [scale, setScale] = useState(1)
  const [chargers, setChargers] = useState<Record<string, number>>({})
  const [showtime, setShowtime] = useState(false)
  const [landmark, setLandmark] = useState<Landmark | null>(null)
  const showtimeRef = useRef(false)
  const rt = useRealtimeStats()
  const stageRef = useRef<HTMLDivElement>(null)
  const [openId, setOpenId] = useState<string | null>(null)
  const [building, setBuilding] = useState(false)
  const [draft, setDraft] = useState('')
  const [cheered, setCheered] = useState<Set<string>>(new Set())
  const [notice, setNotice] = useState<string | null>(null)
  const [bursts, setBursts] = useState<Burst[]>([])
  const [floats, setFloats] = useState<{ id: string; x: number; y: number; e: string; dx: number; delay: number }[]>([])
  const worldRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<HTMLDivElement>(null)

  function announce(msg: string) {
    setNotice(msg)
    setTimeout(() => setNotice((n) => (n === msg ? null : n)), 3500)
  }

  const attractions = useAttractions((a) => announce(openedNotice(a.icon, a.builder_name, a.name)))
  const attractionsRef = useRef(attractions)
  attractionsRef.current = attractions

  // A cheer anywhere sets off fireworks over that ride on every screen (Realtime Broadcast)
  function burstOver(attractionId: string) {
    const a = attractionsRef.current.find((r) => r.id === attractionId)
    const world = worldRef.current
    if (!a || !world) return
    const r = world.getBoundingClientRect()
    const k = r.width / PARK.width
    const id = `${attractionId}-${Date.now()}-${Math.random()}`
    setBursts((b) => [...b.slice(-8), { id, x: r.left + a.pos_x * k, y: r.top + (a.pos_y - 30) * k }])
    setTimeout(() => setBursts((b) => b.filter((x) => x.id !== id)), 2000)
  }

  function burstAtWorld(x: number, y: number) {
    const world = worldRef.current
    if (!world) return
    const r = world.getBoundingClientRect()
    const k = r.width / PARK.width
    const id = `w-${Date.now()}-${Math.random()}`
    setBursts((b) => [...b.slice(-8), { id, x: r.left + x * k, y: r.top + y * k }])
    setTimeout(() => setBursts((b) => b.filter((x) => x.id !== id)), 2000)
  }

  const guestsRef = useRef<Record<string, Guest>>({})
  const meRef = useRef<Guest | null>(null)
  meRef.current = me

  // Emotes float up above the avatar on every screen
  function react(id: string, text: string) {
    if (!EMOTES.includes(text)) return
    const g = id === meRef.current?.id ? meRef.current : guestsRef.current[id]
    if (!g) return
    const batch = Array.from({ length: 6 }, (_, i) => ({
      id: `${id}-${Date.now()}-${i}`,
      x: g.x,
      y: g.y - 50,
      e: text,
      dx: Math.round((Math.random() - 0.5) * 90),
      delay: i * 90,
    }))
    setFloats((f) => [...f.slice(-30), ...batch])
    setTimeout(() => setFloats((f) => f.filter((x) => !batch.some((b) => b.id === x.id))), 2200)
  }

  // Everyone taps 🎆 together: when CHARGE_GOAL different people charge within the window, the whole park lights up
  function onCharge(id: string) {
    if (showtimeRef.current) return
    const now = Date.now()
    setChargers((prev) => {
      const next: Record<string, number> = {}
      for (const [k, at] of Object.entries(prev)) if (now - at < CHARGE_WINDOW) next[k] = at
      next[id] = now
      if (Object.keys(next).length >= CHARGE_GOAL) {
        setTimeout(megaShow, 0)
        return {}
      }
      return next
    })
  }

  function megaShow() {
    if (showtimeRef.current) return
    showtimeRef.current = true
    setShowtime(true)
    announce(t('megaShow'))
    for (let i = 0; i < 18; i++) {
      setTimeout(() => burstAtWorld(150 + Math.random() * (PARK.width - 300), 120 + Math.random() * (PARK.height - 300)), i * 220)
    }
    setTimeout(() => {
      showtimeRef.current = false
      setShowtime(false)
    }, 6000)
  }

  // ambient fireworks so the park never looks still
  useEffect(() => {
    const tm = setInterval(() => {
      if (document.hidden || showtimeRef.current) return
      burstAtWorld(200 + Math.random() * (PARK.width - 400), 120 + Math.random() * 380)
    }, SCREEN ? 5000 : 9000)
    return () => clearInterval(tm)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // expire stale charges so the gauge drains
  useEffect(() => {
    const tm = setInterval(() => {
      setChargers((prev) => {
        const now = Date.now()
        const kept = Object.entries(prev).filter(([, at]) => now - at < CHARGE_WINDOW)
        return kept.length === Object.keys(prev).length ? prev : Object.fromEntries(kept)
      })
    }, 1000)
    return () => clearInterval(tm)
  }, [])

  const { guests, speech, step, speak, firework, charge } = usePark(me, {
    onCharge,
    onFirework: burstOver,
    onJoin: (nick, look) => {
      announce(`${look} ${nick} ${t('joined')}`)
      burstAtWorld(805, 1010)
    },
    onSpeak: react,
    watchOnly: SCREEN,
  })
  guestsRef.current = guests

  // Anonymous sign-in: every visitor gets a real auth.uid() without a form
  useEffect(() => {
    if (SCREEN) return
    supabase.auth.getSession().then(async ({ data }) => {
      if (data.session) return setUserId(data.session.user.id)
      const { data: s, error } = await supabase.auth.signInAnonymously()
      if (error) announce(t('enterFailed') + error.message)
      else setUserId(s.user!.id)
    })
  }, [])

  useEffect(() => {
    if (userId) myCheers(userId).then(setCheered)
  }, [userId])

  // Drop me at the entrance once I have both an identity and a look
  useEffect(() => {
    if (!userId || !profile || me) return
    const start = { id: userId, nick: profile.nick, look: profile.look, x: 760 + Math.random() * 90, y: 960 + Math.random() * 40, walk: 0 }
    setMe(start)
    requestAnimationFrame(() => {
      const v = viewRef.current
      v?.scrollTo({ left: start.x - v.clientWidth / 2, top: start.y - v.clientHeight / 2 })
    })
  }, [userId, profile, me])

  function walkTo(x: number, y: number) {
    if (!me) return
    const target = { x: clamp(x, 20, PARK.width - 20), y: clamp(y, 50, PARK.height - 10) }
    const next = { ...me, ...target, walk: distance(me, target) / WALK_SPEED }
    setMe(next)
    step(next)
  }

  function onParkTap(e: React.MouseEvent) {
    const el = e.target as HTMLElement
    if (el !== worldRef.current && !el.classList.contains('ground')) return
    const r = worldRef.current!.getBoundingClientRect()
    walkTo(e.clientX - r.left, e.clientY - r.top)
  }

  function say(text: string) {
    const t = text.trim().slice(0, 80)
    if (t && me) speak(me.id, t)
  }

  function visit(a: Attraction) {
    setOpenId(a.id)
    walkTo(a.pos_x, a.pos_y + 80)
  }

  async function cheer(a: Attraction) {
    if (cheered.has(a.id)) return
    setCheered((s) => new Set(s).add(a.id))
    const { error } = await supabase.from('cheers').insert({ attraction_id: a.id })
    if (error && error.code !== '23505') announce(t('cheerFailed') + error.message)
    say(`${a.icon} ${a.name} ${t('best')} 🎉`)
    firework(a.id)
  }

  const mine = useMemo(() => attractions.find((a) => a.builder === userId) ?? null, [attractions, userId])
  const open = attractions.find((a) => a.id === openId) ?? null
  const ranking = useMemo(() => [...attractions].sort((a, b) => b.cheer_count - a.cheer_count).slice(0, 5), [attractions])
  const headcount = Object.keys(guests).length + (me && !SCREEN ? 1 : 0)
  const charged = Object.keys(chargers).length
  const gauge = (charged > 0 || showtime) && (
    <div className={'gauge' + (showtime ? ' boom' : '')}>
      {showtime ? (
        t('megaShow')
      ) : (
        <>
          🎆 {t('chargeTitle')} <b>{charged}/{CHARGE_GOAL}</b>
          <span className="gauge-bar">
            <span style={{ width: `${(charged / CHARGE_GOAL) * 100}%` }} />
          </span>
        </>
      )}
    </div>
  )
  const meter = (
    <div className="rt-meter" title="Supabase Realtime events seen by this screen">
      ⚡ Realtime · Presence {headcount} · Broadcast {rt.broadcast} · DB changes {rt.db}
    </div>
  )

  // Big screen: fit the whole park next to the QR panel
  useEffect(() => {
    if (!SCREEN) return
    const fit = () => {
      const el = stageRef.current
      if (el) setScale(Math.min(el.clientWidth / PARK.width, el.clientHeight / PARK.height))
    }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])

  if (!profile && !SCREEN) {
    return (
      <Lobby
        rides={attractions}
        onEnter={(nick, look) => {
          const p = { nick, look }
          try {
            localStorage.setItem(PROFILE_KEY, JSON.stringify(p))
          } catch {
            /* private mode: fine */
          }
          setProfile(p)
        }}
      />
    )
  }

  const park = (
    <div
      className="world"
      ref={worldRef}
      style={{ width: PARK.width, height: PARK.height, ...(SCREEN ? { transform: `scale(${scale})`, transformOrigin: 'top left' } : {}) }}
      onClick={SCREEN ? undefined : onParkTap}
    >
      <Decor />
      <div className="ground road-h" />
      <div className="ground road-v" />
      <Ambient />
      <div className="plaza">⛲</div>
      <div className="gate">🎪 SUPALAND</div>
      <Landmarks onOpen={SCREEN ? undefined : setLandmark} />

      {attractions.length === 0 && (
        <div className="empty-sign">
          {t('empty1')}
          <br />
          {t('empty2')}
        </div>
      )}

      {attractions.map((a) => (
        <button
          key={a.id}
          className={'attraction' + (a.builder === userId ? ' mine' : '')}
          style={{ left: a.pos_x, top: a.pos_y }}
          onClick={() => !SCREEN && visit(a)}
        >
          <span className="attraction-icon" style={{ fontSize: 46 + Math.min(a.cheer_count, 25) * 2 }}>
            {a.icon}
          </span>
          <span className="sign">{a.name}</span>
          {a.cheer_count > 0 && <span className="cheers">🎉 {a.cheer_count}</span>}
        </button>
      ))}

      {Object.values(guests).map((g) => (
        <Avatar
          key={g.id}
          guest={g}
          says={speech[g.id]?.text}
          onTap={
            SCREEN
              ? undefined
              : () => {
                  const theirs = attractions.find((a) => a.builder === g.id)
                  if (theirs) visit(theirs)
                  else announce(`${g.look} ${g.nick} ${t('noRide')}`)
                }
          }
        />
      ))}
      <ParkStaff />
      {me && !SCREEN && <Avatar guest={me} says={speech[me.id]?.text} self />}
      {floats.map((f) => (
        <span key={f.id} className="float-emoji" style={{ left: f.x, top: f.y, animationDelay: `${f.delay}ms`, ['--dx' as string]: `${f.dx}px` }}>
          {f.e}
        </span>
      ))}
    </div>
  )

  if (SCREEN) {
    return (
      <div className="big">
        <div className="big-stage" ref={stageRef}>
          <div style={{ width: PARK.width * scale, height: PARK.height * scale, overflow: 'hidden' }}>{park}</div>
        </div>
        <BigPanel headcount={headcount} rides={ranking} total={attractions.length} />
        <Fireworks bursts={bursts} />
        {gauge}
        {meter}
        {notice && <div className="notice big-notice">{notice}</div>}
      </div>
    )
  }

  return (
    <div className="app">
      <header className="hud">
        <div className="brand">
          🎡 SupaLand <span className="pill">Builder Day Seoul</span>
        </div>
        <div className="counts">
          <span>
            <b>{headcount}</b>{t('online')}
          </span>
          <span>
            <b>{attractions.length}</b>{t('rides')}
          </span>
          <a className="btn vote" href="https://supabase.com/builderday/city/seoul#ranking" target="_blank" rel="noopener noreferrer">
            {t('vote')}
          </a>
          <InviteQR />
          <button className="lang" onClick={switchLang}>{lang === 'ko' ? 'EN' : '한'}</button>
        </div>
      </header>

      <div className="view" ref={viewRef}>
        {park}
      </div>

      <aside className="ranking">
        <h3>{t('topRides')}</h3>
        {ranking.length === 0 && <p className="hint">{t('waiting')}</p>}
        {ranking.map((a, i) => (
          <button key={a.id} className="rank-row" onClick={() => visit(a)}>
            <span>{i + 1}</span>
            <span>{a.icon}</span>
            <span className="grow">{a.name}</span>
            <span>🎉{a.cheer_count}</span>
          </button>
        ))}
      </aside>

      <footer className="dock">
        <div className="quick">
          {QUICK_LINES[lang].map((line) => (
            <button key={line} onClick={() => say(line)}>
              {line}
            </button>
          ))}
        </div>
        <div className="emotes">
          <button className="charge-btn" onClick={() => me && charge(me.id)} aria-label="fireworks charge">
            🎆
          </button>
          {EMOTES.map((e) => (
            <button key={e} onClick={() => say(e)} aria-label={`이모트 ${e}`}>
              {e}
            </button>
          ))}
        </div>
        <form
          className="chat"
          onSubmit={(e) => {
            e.preventDefault()
            say(draft)
            setDraft('')
          }}
        >
          <input value={draft} maxLength={80} onChange={(e) => setDraft(e.target.value)} placeholder={t('sayPlaceholder')} />
          <button type="submit" aria-label="보내기">
            💬
          </button>
        </form>
        <button className={'build' + (mine ? '' : ' pulse')} onClick={() => setBuilding(true)} disabled={!me}>
          {mine ? t('edit') : t('build')}
        </button>
      </footer>

      {open && <AttractionCard attraction={open} cheered={cheered.has(open.id)} onCheer={() => cheer(open)} onClose={() => setOpenId(null)} />}

      {building && me && (
        <BuildSheet
          mine={mine}
          builderName={profile?.nick ?? "builder"}
          spot={{ x: me.x, y: me.y - 70 }}
          onClose={(msg) => {
            setBuilding(false)
            if (msg) announce(msg)
          }}
        />
      )}

      {landmark && <LandmarkCard landmark={landmark} onClose={() => setLandmark(null)} />}
      <Fireworks bursts={bursts} />
      {gauge}
      {meter}
      {notice && <div className="notice">{notice}</div>}
      <div className="unofficial">Unofficial fan project · not affiliated with Supabase</div>
    </div>
  )
}
