import { useMemo, useState } from 'react'
import { useStore } from '../store'
import { Badge, Modal, Field, Empty } from '../components'
import { fmtDate } from '../utils'

const TONES = { valide: 'vert', bientot: 'orange', expire: 'rouge', absent: 'gris' }
const LABELS = { valide: 'Valide', bientot: 'Bientôt expiré', expire: 'Expiré', absent: 'Aucun' }

function AddCertificat({ memberId, onClose }) {
  const s = useStore()
  const [f, setF] = useState({
    memberId: memberId || s.members[0]?.id || '',
    dateVisite: s.todayStr,
    dateExpiration: '',
    medecin: '',
  })
  const set = (k) => (e) => setF((f) => ({ ...f, [k]: e.target.value }))
  const submit = (e) => {
    e.preventDefault()
    const expiration = f.dateExpiration || new Date(Date.now() + 365 * 864e5).toISOString().slice(0, 10)
    s.addCertificat({ ...f, dateExpiration: expiration })
    onClose()
  }
  if (s.members.length === 0) return <Empty>Créez d’abord un adhérent.</Empty>
  return (
    <form onSubmit={submit}>
      <Field label="Adhérent">
        <select value={f.memberId} onChange={set('memberId')}>
          {s.members.map((m) => <option key={m.id} value={m.id}>{m.prenom} {m.nom}</option>)}
        </select>
      </Field>
      <div className="form-grid">
        <Field label="Date de la visite"><input type="date" value={f.dateVisite} onChange={set('dateVisite')} /></Field>
        <Field label="Valable jusqu’au"><input type="date" value={f.dateExpiration} onChange={set('dateExpiration')} /></Field>
        <Field label="Médecin"><input value={f.medecin} onChange={set('medecin')} placeholder="Dr…" /></Field>
      </div>
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onClose}>Annuler</button>
        <button type="submit" className="btn">Enregistrer</button>
      </div>
    </form>
  )
}

export default function Certificats() {
  const s = useStore()
  const [filter, setFilter] = useState('tous')
  const [adding, setAdding] = useState(false)
  const [forMember, setForMember] = useState(null)

  const rows = useMemo(() =>
    s.members.map((m) => {
      const st = s.certStatut(m.id)
      const c = s.certOf(m.id)
      return { m, st, c, jours: c ? s.expireCertifs(c.dateExpiration) : null }
    }).filter((r) => filter === 'tous' || r.st === filter),
  [s, filter])

  return (
    <div className="page">
      <div className="page-head">
        <h2>{s.settings.certificatLabel}</h2>
        <button className="btn" onClick={() => setAdding(true)}>+ Certificat</button>
      </div>

      <div className="chip-row">
        {[['tous', 'Tous'], ['valide', 'Valides'], ['bientot', 'Bientôt expirés'], ['expire', 'Expirés'], ['absent', 'Manquants']].map(([f, label]) => (
          <button key={f} className={`chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>{label}</button>
        ))}
      </div>

      {rows.length === 0 ? (
        <Empty icon="🩺">Aucun {s.settings.certificatLabel.toLowerCase()} pour ce filtre.</Empty>
      ) : (
        <div className="list">
          {rows.map(({ m, st, c, jours }) => (
            <div key={m.id} className="list-item">
              <div className="list-main">
                <b>{m.prenom} {m.nom}</b>
                <span className="muted small">
                  {c
                    ? `Visite le ${fmtDate(c.dateVisite)} — valable jusqu’au ${fmtDate(c.dateExpiration)}${jours !== null ? ` (${jours < 0 ? 'expiré' : jours + ' j restants'})` : ''}`
                    : 'Aucun certificat déposé'}
                </span>
              </div>
              <div className="list-badges">
                <Badge tone={TONES[st]}>{LABELS[st]}</Badge>
                <button className="btn btn-ghost small" onClick={() => setForMember(m.id)}>Mettre à jour</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {adding && <Modal title="Nouveau certificat" onClose={() => setAdding(false)}><AddCertificat onClose={() => setAdding(false)} /></Modal>}
      {forMember && <Modal title="Mettre à jour le certificat" onClose={() => setForMember(null)}><AddCertificat memberId={forMember} onClose={() => setForMember(null)} /></Modal>}
    </div>
  )
}
