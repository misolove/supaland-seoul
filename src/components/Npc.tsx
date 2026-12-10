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

const PG_TIPS: Record<Lang, string>[] = [
  { en: "I'm Pg 🐘. Every ride here is a row in me!", ko: '저는 Pg 🐘. 여기 놀이기구는 전부 제 안의 한 줄이에요!' },
  { en: 'RLS keeps your ride yours 🔒', ko: 'RLS가 당신 놀이기구를 지켜줘요 🔒' },
  { en: 'Visit Postgres Plaza up north 🏛', ko: '위쪽 Postgres Plaza에 놀러오세요 🏛' },
  { en: 'Cheers are counted by a trigger. No cheating! 😎', ko: '응원은 트리거가 세요. 조작 불가! 😎' },
]

const ROBO_TIPS: Record<Lang, string>[] = [
  { en: 'Tap 🎆 together for a mega show!', ko: '다 같이 🎆 누르면 대형 불꽃쇼!' },
  { en: 'Beep! Tap a visitor to see their ride 🤖', ko: '삐빅! 사람을 누르면 그 사람 놀이기구가 보여요 🤖' },
  { en: 'Ride the Realtime Coaster 🎢', ko: 'Realtime Coaster 타보세요 🎢' },
  { en: "Don't forget to vote 🗳", ko: '투표 잊지 마세요 🗳' },
]

type Props = { face?: string; label?: string; start?: { x: number; y: number }; tips?: Record<Lang, string>[]; firstDelay?: number }

const between = (a: number, b: number) => a + Math.random() * (b - a)

export function Npc({ face = '⚡', label = 'Bolt ⚡', start = START, tips = TIPS, firstDelay = 1500 }: Props) {
  const [spot, setSpot] = useState({ ...start, walk: 0 })
  const [tip, setTip] = useState<string | null>(null)

  useEffect(() => {
    let cur = start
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    let i = -1 // first line is always the build nudge
    let hide: ReturnType<typeof setTimeout>
    const speakNext = () => {
      i = (i + 1) % tips.length
      setTip(tips[i][lang])
      hide = setTimeout(() => setTip(null), TALK_FOR)
    }
    const first = setTimeout(speakNext, firstDelay)
    const talk = setInterval(speakNext, TALK_EVERY)
    return () => {
      clearInterval(talk)
      clearTimeout(first)
      clearTimeout(hide)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="avatar" style={{ left: spot.x, top: spot.y, transition: `left ${spot.walk}s linear, top ${spot.walk}s linear` }}>
      {tip && <div className="bubble" style={{ maxWidth: 'none' }}>{tip}</div>}
      <div className="face">{face}</div>
      <div className="name staff">{label} · staff</div>
    </div>
  )
}

export function ParkStaff() {
  return (
    <>
      <Npc />
      <Npc face="🐘" label="Pg" start={{ x: 420, y: 380 }} tips={PG_TIPS} firstDelay={3500} />
      <Npc face="🤖" label="Robo" start={{ x: 1150, y: 700 }} tips={ROBO_TIPS} firstDelay={5000} />
    </>
  )
}
