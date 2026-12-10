import type { Attraction } from '../lib/supabase'

type Props = {
  attraction: Attraction
  cheered: boolean
  onCheer: () => void
  onClose: () => void
}

export function AttractionCard({ attraction: a, cheered, onCheer, onClose }: Props) {
  return (
    <div className="modal" onClick={onClose}>
      <div className="card" onClick={(e) => e.stopPropagation()}>
        <div className="card-icon">{a.icon}</div>
        <h2>{a.name}</h2>
        <p className="by">by {a.builder_name}</p>
        {a.tagline && <p className="tagline">{a.tagline}</p>}
        <div className="actions">
          {a.link && (
            <a className="btn" href={a.link} target="_blank" rel="noopener noreferrer">
              🎟 탑승하기
            </a>
          )}
          <button className="btn primary" disabled={cheered} onClick={onCheer}>
            {cheered ? '응원 완료 ✓' : '🎉 응원하기'} · {a.cheer_count}
          </button>
        </div>
        <button className="link-btn" onClick={onClose}>
          닫기
        </button>
      </div>
    </div>
  )
}
