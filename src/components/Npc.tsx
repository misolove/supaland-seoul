import { useEffect, useState } from 'react'
import { lang, type Lang } from '../lib/i18n'
import { clamp, distance, PARK } from '../lib/supabase'

const SPEED = 40 // px per second
const EDGE_X = 170 // keeps the widest bubble inside the world
const TALK_EVERY = 6000
const TALK_FOR = 3500
const START = { x: 930, y: 900 } // near the entrance so newcomers meet Bolt first

const TIPS: Record<Lang, string>[] = [
  { en: 'Your project → a ride! Tap the green button 👇', ko: '내 프로젝트를 놀이기구로! 초록 버튼 👇' },
  { en: 'Turn your project into a ride!', ko: '놀이기구를 세워보세요!' },
  { en: "Cheer 🎉 on someone else's ride", ko: '다른 사람 놀이기구에 응원 🎉 눌러봐요' },
  { en: "Hi, I'm Bolt, your guide ⚡", ko: '안녕하세요, 가이드 Bolt예요 ⚡' },
  { en: 'Tap the ground to walk there', ko: '땅을 누르면 그곳으로 걸어가요' },
  { en: 'Say hi with a speech bubble 👋', ko: '말풍선으로 인사해봐요 👋' },
  { en: 'Rides grow as cheers pile up!', ko: '응원이 쌓이면 놀이기구가 커져요!' },
]

const between = (a: number, b: number) => a + Math.random() * (b - a)

export function Npc() {
  const [spot, setSpot] = useState({ ...START, walk: 0 })
  const [tip, setTip] = useState<string | null>(null)

  useEffect(() => {
    let cur = START
    let timer: ReturnType<typeof setTimeout>
    const wander = () => {
      const next = {
        x: clamp(Math.round(cur.x + between(-260, 260)), EDGE_X, PARK.width - EDGE_X),
        y: clamp(Math.round(cur.y + between(-200, 200)), 100, PARK.height - 60),
      }
      const walk = distance(cur, next) / SPEED
      cur = next
      setSpot({ ...next, walk })
      timer = setTimeout(wander, walk * 1000 + between(500, 2500))
    }
    timer = setTimeout(wander, 1000)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    let i = -1 // first line is always the build nudge
    let hide: ReturnType<typeof setTimeout>
    const speakNext = () => {
      i = (i + 1) % TIPS.length
      setTip(TIPS[i][lang])
      hide = setTimeout(() => setTip(null), TALK_FOR)
    }
    const first = setTimeout(speakNext, 1500)
    const talk = setInterval(speakNext, TALK_EVERY)
    return () => {
      clearInterval(talk)
      clearTimeout(first)
      clearTimeout(hide)
    }
  }, [])

  return (
    <div className="avatar" style={{ left: spot.x, top: spot.y, transition: `left ${spot.walk}s linear, top ${spot.walk}s linear` }}>
      {tip && <div className="bubble" style={{ maxWidth: 'none' }}>{tip}</div>}
      <div className="face">⚡</div>
      <div className="name">Bolt ⚡</div>
    </div>
  )
}
