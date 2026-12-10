import { t } from '../lib/i18n'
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
              {t('ride')}
            </a>
          )}
          <button className="btn primary" disabled={cheered} onClick={onCheer}>
            {cheered ? t('cheered') : t('cheer')} · {a.cheer_count}
          </button>
        </div>
        <button className="link-btn" onClick={onClose}>
          {t('close')}
        </button>
      </div>
    </div>
  )
}
