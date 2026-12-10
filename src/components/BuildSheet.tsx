import { useState } from 'react'
import { supabase, clamp, PARK, type Attraction } from '../lib/supabase'

const ICONS = ['🎠', '🎡', '🎢', '🚀', '🏰', '🎪', '🛸', '🎯', '🧪', '🎮', '🍿', '⚡']

type Props = {
  mine: Attraction | null
  builderName: string
  spot: { x: number; y: number }
  onClose: (message?: string) => void
}

export function BuildSheet({ mine, builderName, spot, onClose }: Props) {
  const [name, setName] = useState(mine?.name ?? '')
  const [tagline, setTagline] = useState(mine?.tagline ?? '')
  const [link, setLink] = useState(mine?.link ?? '')
  const [icon, setIcon] = useState(mine?.icon ?? ICONS[0])
  const [saving, setSaving] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setProblem(null)
    const url = link.trim()
    const fields = {
      builder_name: builderName,
      name: name.trim(),
      tagline: tagline.trim(),
      link: url ? (/^https?:\/\//i.test(url) ? url : `https://${url}`) : null,
      icon,
      pos_x: clamp(Math.round(spot.x), 60, PARK.width - 60),
      pos_y: clamp(Math.round(spot.y), 90, PARK.height - 90),
    }
    const { error } = mine
      ? await supabase.from('attractions').update(fields).eq('id', mine.id)
      : await supabase.from('attractions').insert(fields)
    setSaving(false)
    if (error) return setProblem(error.message)
    onClose(mine ? '놀이기구를 고쳤어요 🛠' : '개장! 🎉 모두의 화면에 방금 나타났어요')
  }

  return (
    <div className="modal" onClick={() => onClose()}>
      <form className="card" onClick={(e) => e.stopPropagation()} onSubmit={save}>
        <h2>{mine ? '내 놀이기구 고치기' : '내 프로젝트로 놀이기구 세우기'}</h2>
        <p className="hint">{mine ? '지금 서 있는 자리로 옮겨져요' : '지금 서 있는 자리에 세워져요'}</p>
        <div className="picker compact">
          {ICONS.map((i) => (
            <button type="button" key={i} className={i === icon ? 'on' : ''} onClick={() => setIcon(i)}>
              {i}
            </button>
          ))}
        </div>
        <input required maxLength={40} value={name} onChange={(e) => setName(e.target.value)} placeholder="프로젝트 이름" />
        <textarea maxLength={120} value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder="한 줄 소개 (최대 120자)" />
        <input value={link} onChange={(e) => setLink(e.target.value)} placeholder="프로젝트 URL (선택)" inputMode="url" />
        {problem && <p className="error">{problem}</p>}
        <div className="actions">
          <button type="button" className="btn" onClick={() => onClose()}>
            취소
          </button>
          <button type="submit" className="btn primary" disabled={saving || !name.trim()}>
            {saving ? '짓는 중…' : mine ? '저장' : '개장하기 🎉'}
          </button>
        </div>
      </form>
    </div>
  )
}
