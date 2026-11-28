import { useEffect } from 'react'
import { useStore } from '../store'
import { Empty } from '../components'
import { fmtDateTime } from '../utils'

const ICONS = { licence: '🪪', paiement: '💳', certificat: '🩺', news: '📰', info: 'ℹ️' }

export default function Notifications() {
  const s = useStore()
  const nonLues = s.notifications.filter((n) => !n.lu).length

  useEffect(() => {
    if (!('Notification' in window)) return
    if (Notification.permission === 'default') {
      Notification.requestPermission().then((perm) => {
        if (perm === 'granted') {
          new Notification('Club Manager', { body: 'Les notifications sont activées sur cet appareil ✅' })
        }
      }).catch(() => {})
    }
  }, [])

  return (
    <div className="page">
      <div className="page-head">
        <h2>🔔 Notifications {nonLues > 0 && <span className="count">{nonLues}</span>}</h2>
        <div className="row-actions">
          <button className="btn btn-ghost" onClick={s.markAllNotifRead} disabled={nonLues === 0}>Tout marquer lu</button>
          <button className="btn btn-ghost danger" onClick={s.clearNotifs} disabled={s.notifications.length === 0}>Vider</button>
        </div>
      </div>

      {s.notifications.length === 0 ? (
        <Empty icon="🔔">Aucune notification.</Empty>
      ) : (
        <div className="list">
          {s.notifications.map((n) => (
            <div key={n.id} className={`list-item notif ${n.lu ? '' : 'unread'}`} onClick={() => s.markNotifRead(n.id)}>
              <div className="avatar">{ICONS[n.type] || ICONS.info}</div>
              <div className="list-main">
                <b>{n.titre}</b>
                <span className="muted small">{n.message}</span>
              </div>
              <span className="muted small">{fmtDateTime(n.date)}</span>
            </div>
          ))}
        </div>
      )}

      <p className="muted small">
        En application installée (PWA), les notifications système sont utilisées quand l’autorisation est accordée.
        En mode connecté (Supabase/Firebase), ces mêmes notifications deviennent des push multi-appareils.
      </p>
    </div>
  )
}
