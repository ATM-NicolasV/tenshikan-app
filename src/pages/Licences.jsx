import { useMemo, useState } from 'react'
import { useStore } from '../store'
import { Badge, Modal, Field, Empty } from '../components'
import { fmtDate } from '../utils'

const TONES = { validee: 'vert', demandee: 'orange', brouillon: 'gris', refusee: 'rouge' }
const LABELS = { validee: 'Validée', demandee: 'En attente', brouillon: 'Brouillon', refusee: 'Refusée' }
const TYPES = ['Loisir', 'Compétition', 'École de sport', 'Entraîneur', 'Dirigeant']

function NewLicence({ onClose }) {
  const s = useStore()
  const [f, setF] = useState({ memberId: s.members[0]?.id || '', type: 'Loisir' })
  if (s.members.length === 0) return <Empty>Créez d’abord un adhérent.</Empty>
  return (
    <form onSubmit={(e) => {
      e.preventDefault()
      s.addLicence({ memberId: f.memberId, saison: s.settings.saison, type: f.type, statut: 'demandee', numero: '', dateDemande: s.todayStr, dateValidation: null })
      onClose()
    }}>
      <Field label="Adhérent">
        <select value={f.memberId} onChange={(e) => setF((f) => ({ ...f, memberId: e.target.value }))}>
          {s.members.map((m) => <option key={m.id} value={m.id}>{m.prenom} {m.nom}</option>)}
        </select>
      </Field>
      <Field label="Type de licence">
        <select value={f.type} onChange={(e) => setF((f) => ({ ...f, type: e.target.value }))}>
          {TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
      </Field>
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onClose}>Annuler</button>
        <button type="submit" className="btn">Créer la demande</button>
      </div>
    </form>
  )
}

export default function Licences() {
  const s = useStore()
  const [filter, setFilter] = useState('tous')
  const [adding, setAdding] = useState(false)

  const list = useMemo(() =>
    s.licences
      .filter((l) => filter === 'tous' || l.statut === filter)
      .map((l) => ({ ...l, nom: s.nameOf(l.memberId) })),
  [s, filter])

  return (
    <div className="page">
      <div className="page-head">
        <h2>Licences</h2>
        <button className="btn" onClick={() => setAdding(true)}>+ Demande de licence</button>
      </div>

      <div className="chip-row">
        {['tous', 'demandee', 'validee', 'brouillon', 'refusee'].map((f) => (
          <button key={f} className={`chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
            {f === 'tous' ? 'Toutes' : LABELS[f]}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <Empty icon="🪪">Aucune licence pour ce filtre.</Empty>
      ) : (
        <div className="list">
          {list.map((l) => (
            <div key={l.id} className="list-item">
              <div className="list-main">
                <b>{l.nom}</b>
                <span className="muted small">{l.type} · saison {l.saison} · demandée le {fmtDate(l.dateDemande)}{l.numero ? ` · n° ${l.numero}` : ''}</span>
              </div>
              <div className="list-badges">
                <Badge tone={TONES[l.statut]}>{LABELS[l.statut]}</Badge>
                {l.statut === 'demandee' && (
                  <>
                    <button className="btn btn-ghost small" onClick={() => s.setLicenceStatut(l.id, 'validee')}>✔ Valider</button>
                    <button className="btn btn-ghost small danger" onClick={() => s.setLicenceStatut(l.id, 'refusee')}>✘ Refuser</button>
                  </>
                )}
                {l.statut === 'brouillon' && (
                  <button className="btn btn-ghost small" onClick={() => s.setLicenceStatut(l.id, 'demandee')}>📤 Envoyer</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {adding && <Modal title="Nouvelle licence" onClose={() => setAdding(false)}><NewLicence onClose={() => setAdding(false)} /></Modal>}
    </div>
  )
}
