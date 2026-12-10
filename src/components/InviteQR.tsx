import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import QRCode from 'qrcode'
import { t } from '../lib/i18n'

export function InviteQR() {
  const [open, setOpen] = useState(false)
  const [qr, setQr] = useState<string | null>(null)
  const url = window.location.origin

  useEffect(() => {
    if (!open) return
    let stale = false
    QRCode.toDataURL(url, { width: 640, margin: 2 })
      .then((data) => {
        if (!stale) setQr(data)
      })
      .catch(() => {
        if (!stale) setQr(null)
      })
    return () => {
      stale = true
    }
  }, [open, url])

  return (
    <>
      <button className="btn" onClick={() => setOpen(true)}>
        {t('invite')}
      </button>
      {open &&
        // Portal: inside .hud the modal would be trapped under .ranking and .dock.
        createPortal(
          <div className="modal" onClick={() => setOpen(false)}>
            <div className="card" style={{ maxHeight: 'calc(100dvh - 32px)', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
              <h2>{t('invite')}</h2>
              <p className="hint">{t('inviteHint')}</p>
              {qr && <img src={qr} alt={t('inviteQrAlt')} style={{ width: 'min(100%, 45dvh)', height: 'auto', alignSelf: 'center', imageRendering: 'pixelated' }} />}
              <p style={{ margin: 0, fontWeight: 700, wordBreak: 'break-all' }}>{url}</p>
              <button autoFocus className="link-btn" onClick={() => setOpen(false)}>
                {t('close')}
              </button>
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}
