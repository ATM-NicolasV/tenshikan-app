import { useState } from 'react'
import { useStore } from '../store'
import { Badge, Field, Empty, Modal } from '../components'
import { fmtDate, fmtEuro, initials } from '../utils'
import { FichePrint } from './Adherents'

function MesInfos() {
  const s = useStore()
  const base = {
    tel: s.myMember?.tel || '', email: s.myMember?.email || '',
    adresse: s.myMember?.adresse || '', contactUrgence: s.myMember?.contactUrgence || '',
    telUrgence: s.myMember?.telUrgence || '',
  }
  const [f, setF] = useState(base)
  const set = (k) => (e) => setF((f) => ({ ...f, [k]: e.target.value }))
  const saved = JSON.stringify(f) !== JSON.stringify(base)
  return (
    <div className="card">
      <h3>🧑 Mes informations</h3>
      <p className="muted small">{s.myMember?.categorie} · {s.myMember?.section || 'Sans section'}</p>
      <div className="form-grid">
        <Field label="Téléphone"><input value={f.tel} onChange={set('tel')} /></Field>
        <Field label="E-mail"><input type="email" value={f.email} onChange={set('email')} /></Field>
        <Field label="Adresse"><input value={f.adresse} onChange={set('adresse')} /></Field>
        <Field label="Contact d’urgence"><input value={f.contactUrgence} onChange={set('contactUrgence')} /></Field>
        <Field label="Tél. urgence"><input value={f.telUrgence} onChange={set('telUrgence')} /></Field>
      </div>
      <div className="form-actions">
        <button className="btn" disabled={!saved} onClick={() => s.updateMember(s.myMemberId, f)}>Enregistrer</button>
      </div>
    </div>
  )
}

function DeclarePaiement({ onClose }) {
  const s = useStore()
  const [f, setF] = useState({ montant: s.settings.cotisation, methode: 'Virement', libelle: 'Cotisation saison' })
  const set = (k) => (e) => setF((f) => ({ ...f, [k]: e.target.value }))
  return (
    <form onSubmit={(e) => { e.preventDefault(); s.declarePaiement(s.myMemberId, f); onClose() }}>
      <div className="form-grid">
        <Field label="Libellé"><input value={f.libelle} onChange={set('libelle')} /></Field>
        <Field label="Montant (€)"><input type="number" min="1" step="0.01" value={f.montant} onChange={set('montant')} /></Field>
        <Field label="Méthode">
          <select value={f.methode} onChange={set('methode')}>
            <option>Virement</option><option>CB</option><option>Chèque</option><option>Espèces</option>
          </select>
        </Field>
      </div>
      <p className="muted small">Votre déclaration sera validée par le bureau après réception.</p>
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onClose}>Annuler</button>
        <button type="submit" className="btn">Déclarer</button>
      </div>
    </form>
  )
}

export default function Portal() {
  const s = useStore()
  const [showFiche, setShowFiche] = useState(false)
  const [declaring, setDeclaring] = useState(false)
  const m = s.myMember
  if (!m) return <Empty icon="👤">Aucune fiche adhérent n’est liée à ce compte. Contactez le bureau.</Empty>

  const mesLicences = s.licences.filter((l) => l.memberId === s.myMemberId)
  const mesPaiements = s.paiements.filter((p) => p.memberId === s.myMemberId)
  const cert = s.certOf(s.myMemberId)
  const certSt = s.certStatut(s.myMemberId)
  const licenceCourante = mesLicences.find((l) => l.saison === s.settings.saison)
  const dejaReinscrit = mesLicences.some((l) => l.saison === s.nextSaison(s.settings.saison))

  return (
    <div className="page">
      <div className="portal-head card">
        <div className="avatar big">{initials(m.prenom, m.nom)}</div>
        <div className="portal-head-main">
          <h2>Bonjour {m.prenom} 👋</h2>
          <p className="muted">{m.categorie} · {m.section || 'Sans section'}</p>
          <div className="list-badges">
            {licenceCourante
              ? <Badge tone={{ validee: 'vert', demandee: 'orange', brouillon: 'gris', refusee: 'rouge' }[licenceCourante.statut]}>
                  Licence {licenceCourante.statut.replace('_', ' ')}{licenceCourante.numero ? ` · ${licenceCourante.numero}` : ''}
                </Badge>
              : <Badge tone="rouge">Pas de licence {s.settings.saison}</Badge>}
            <Badge tone={{ valide: 'vert', bientot: 'orange', expire: 'rouge', absent: 'gris' }[certSt]}>
              {{ valide: 'Certificat OK', bientot: 'Certificat ⚠', expire: 'Certificat expiré', absent: 'Certificat manquant' }[certSt]}
            </Badge>
            {s.impaye(s.myMemberId) > 0
              ? <Badge tone="orange">{fmtEuro(s.impaye(s.myMemberId))} à régler</Badge>
              : <Badge tone="vert">À jour de paiement</Badge>}
          </div>
        </div>
      </div>

      <MesInfos />

      <div className="card">
        <div className="card-head">
          <h3>🪪 Ma licence</h3>
          {!dejaReinscrit && licenceCourante && (
            <button className="btn small" onClick={() => { if (confirm(`Vous réinscrire pour la saison ${s.nextSaison(s.settings.saison)} ?`)) s.reinscrire(s.myMemberId) }}>
              📝 Réinscription {s.nextSaison(s.settings.saison)}
            </button>
          )}
        </div>
        {mesLicences.length === 0 && <Empty icon="🪪">Aucune licence. Contactez le bureau pour vous engager.</Empty>}
        {mesLicences.map((l) => (
          <div key={l.id} className="row">
            <span>{l.type} · saison {l.saison}{l.numero ? ` · n° ${l.numero}` : ''}</span>
            <Badge tone={{ validee: 'vert', demandee: 'orange', brouillon: 'gris', refusee: 'rouge' }[l.statut]}>{l.statut.replace('_', ' ')}</Badge>
          </div>
        ))}
        {dejaReinscrit && <p className="muted small">✅ Votre demande de réinscription pour {s.nextSaison(s.settings.saison)} est enregistrée, en attente de validation du bureau.</p>}
      </div>

      <div className="card">
        <div className="card-head">
          <h3>💳 Mes paiements</h3>
          <button className="btn btn-ghost small" onClick={() => setDeclaring(true)}>+ Déclarer un paiement</button>
        </div>
        {mesPaiements.length === 0 && <Empty icon="💳">Aucun paiement enregistré.</Empty>}
        {mesPaiements.map((p) => (
          <div key={p.id} className="row">
            <span>{p.libelle} · {fmtDate(p.date)}{p.methode ? ` · ${p.methode}` : ''}</span>
            <span className="list-badges">
              <b>{fmtEuro(p.montant)}</b>
              <Badge tone={{ paye: 'vert', en_attente: 'orange', annule: 'gris' }[p.statut]}>{p.statut.replace('_', ' ')}</Badge>
            </span>
          </div>
        ))}
        <div className="row total"><span>Reste à régler</span><b className="danger">{fmtEuro(s.impaye(s.myMemberId))}</b></div>
      </div>

      <div className="card">
        <h3>🩺 Mon certificat médical</h3>
        {cert ? (
          <div className="row">
            <span>Déposé — valable jusqu’au {fmtDate(cert.dateExpiration)}{cert.medecin ? ` (${cert.medecin})` : ''}</span>
            <Badge tone={{ valide: 'vert', bientot: 'orange', expire: 'rouge' }[certSt]}>
              {{ valide: 'Valide', bientot: 'Bientôt expiré', expire: 'Expiré' }[certSt]}
            </Badge>
          </div>
        ) : (
          <p className="muted">Aucun certificat déposé. Remettez-le au bureau lors du prochain entraînement.</p>
        )}
      </div>

      <div className="form-actions">
        <button className="btn btn-ghost" onClick={() => setShowFiche(true)}>🖨️ Ma fiche d’inscription</button>
      </div>

      {showFiche && <FichePrint m={m} onClose={() => setShowFiche(false)} />}
      {declaring && (
        <Modal title="Déclarer un paiement" onClose={() => setDeclaring(false)}>
          <DeclarePaiement onClose={() => setDeclaring(false)} />
        </Modal>
      )}
    </div>
  )
}
