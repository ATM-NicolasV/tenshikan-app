import { useMemo, useState } from 'react'
import { useStore } from '../store'
import { Badge, Modal, Field, Empty, Stat } from '../components'
import { fmtDate, fmtEuro } from '../utils'

const TONES = { paye: 'vert', en_attente: 'orange', annule: 'gris' }
const LABELS = { paye: 'Payé', en_attente: 'En attente', annule: 'Annulé' }

function NewPaiement({ onClose }) {
  const s = useStore()
  const [f, setF] = useState({
    memberId: s.members[0]?.id || '', libelle: 'Cotisation saison',
    montant: s.settings.cotisation, type: 'cotisation', methode: '', date: s.todayStr, statut: 'en_attente',
  })
  const set = (k) => (e) => setF((f) => ({ ...f, [k]: e.target.value }))
  if (s.members.length === 0) return <Empty>Créez d’abord un adhérent.</Empty>
  return (
    <form onSubmit={(e) => { e.preventDefault(); s.addPaiement(f); onClose() }}>
      <Field label="Adhérent">
        <select value={f.memberId} onChange={set('memberId')}>
          {s.members.map((m) => <option key={m.id} value={m.id}>{m.prenom} {m.nom}</option>)}
        </select>
      </Field>
      <div className="form-grid">
        <Field label="Libellé"><input value={f.libelle} onChange={set('libelle')} /></Field>
        <Field label="Montant (€)"><input type="number" min="0" step="0.01" value={f.montant} onChange={set('montant')} /></Field>
        <Field label="Type">
          <select value={f.type} onChange={set('type')}>
            <option value="cotisation">Cotisation</option>
            <option value="licence">Licence</option>
            <option value="autre">Autre</option>
          </select>
        </Field>
        <Field label="Méthode">
          <select value={f.methode} onChange={set('methode')}>
            <option value="">— À définir —</option>
            <option>CB</option><option>Espèces</option><option>Chèque</option><option>Virement</option>
          </select>
        </Field>
      </div>
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onClose}>Annuler</button>
        <button type="submit" className="btn">Enregistrer</button>
      </div>
    </form>
  )
}

export default function Paiements() {
  const s = useStore()
  const [filter, setFilter] = useState('tous')
  const [adding, setAdding] = useState(false)

  const kpi = useMemo(() => {
    const paye = s.paiements.filter((p) => p.statut === 'paye').reduce((a, p) => a + p.montant, 0)
    const attente = s.paiements.filter((p) => p.statut === 'en_attente').reduce((a, p) => a + p.montant, 0)
    return { paye, attente }
  }, [s])

  const list = useMemo(() =>
    s.paiements
      .filter((p) => filter === 'tous' || p.statut === filter)
      .map((p) => ({ ...p, nom: s.nameOf(p.memberId) })),
  [s, filter])

  return (
    <div className="page">
      <div className="page-head">
        <h2>Paiements</h2>
        <button className="btn" onClick={() => setAdding(true)}>+ Paiement</button>
      </div>

      <div className="stats-grid">
        <Stat label="Encaissé" value={fmtEuro(kpi.paye)} tone="vert" />
        <Stat label="En attente" value={fmtEuro(kpi.attente)} tone="orange" />
      </div>

      <div className="chip-row">
        {['tous', 'paye', 'en_attente', 'annule'].map((f) => (
          <button key={f} className={`chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
            {f === 'tous' ? 'Tous' : LABELS[f]}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <Empty icon="💳">Aucun paiement pour ce filtre.</Empty>
      ) : (
        <div className="list">
          {list.map((p) => (
            <div key={p.id} className="list-item">
              <div className="list-main">
                <b>{p.nom}</b>
                <span className="muted small">{p.libelle} · {fmtDate(p.date)}{p.methode ? ` · ${p.methode}` : ''}</span>
              </div>
              <div className="list-badges">
                <b>{fmtEuro(p.montant)}</b>
                <Badge tone={TONES[p.statut]}>{LABELS[p.statut]}</Badge>
                {p.statut === 'en_attente' && (
                  <>
                    <button className="btn btn-ghost small" onClick={() => s.setPaiementStatut(p.id, 'paye')}>✔ Encaisser</button>
                    <button className="btn btn-ghost small danger" onClick={() => s.setPaiementStatut(p.id, 'annule')}>✘</button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {adding && <Modal title="Nouveau paiement" onClose={() => setAdding(false)}><NewPaiement onClose={() => setAdding(false)} /></Modal>}
    </div>
  )
}
