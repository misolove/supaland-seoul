import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import type { Attraction } from '../lib/supabase'

type Props = { headcount: number; rides: Attraction[]; total: number }

/** Side panel for the venue screen: scan-to-join QR, live counts, top rides. */
export function BigPanel({ headcount, rides, total }: Props) {
  const [qr, setQr] = useState<string | null>(null)
  const url = window.location.origin

  useEffect(() => {
    QRCode.toDataURL(url, { width: 720, margin: 1 }).then(setQr).catch(() => setQr(null))
  }, [url])

  return (
    <aside className="big-panel">
      <div className="big-brand">🎡 SupaLand</div>
      <p className="big-tag">Everyone in this room, in one live park</p>
      <p className="big-tag ko">이 방의 모두가 한 공원에. 프로젝트는 놀이기구가 돼요</p>
      {qr && <img className="big-qr" src={qr} alt="Scan to join SupaLand" />}
      <div className="big-url">{url.replace(/^https?:\/\//, '')}</div>
      <p className="big-cta">Scan → pick an avatar → open your ride 🎢</p>
      <div className="big-counts">
        <div>
          <b>{headcount}</b>
          <span>in the park</span>
        </div>
        <div>
          <b>{total}</b>
          <span>rides</span>
        </div>
      </div>
      <h3>🏆 Top rides</h3>
      <ol className="big-rank">
        {rides.length === 0 && <li className="dim">Waiting for the first ride…</li>}
        {rides.map((a) => (
          <li key={a.id}>
            <span>
              {a.icon} {a.name}
            </span>
            <span>🎉 {a.cheer_count}</span>
          </li>
        ))}
      </ol>
      <p className="big-foot">Supabase Realtime · Auth · Postgres — unofficial fan project</p>
    </aside>
  )
}
