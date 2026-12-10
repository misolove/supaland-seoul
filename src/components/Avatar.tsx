import { t } from '../lib/i18n'
import type { Guest } from '../lib/supabase'

export function Avatar({ guest, says, self, onTap }: { guest: Guest; says?: string; self?: boolean; onTap?: () => void }) {
  return (
    <div
      className={'avatar' + (self ? ' me' : '') + (onTap ? ' tappable' : '')}
      onClick={onTap}
      style={{ left: guest.x, top: guest.y, transition: `left ${guest.walk}s linear, top ${guest.walk}s linear` }}
    >
      {says && <div className="bubble">{says}</div>}
      <div className="face">{guest.look}</div>
      <div className="name">{self ? `${guest.nick} (${t('you')})` : guest.nick}</div>
    </div>
  )
}
