import { useMemo, useState } from 'react'
import { useStore } from '../store'
import { Badge, Modal, Field, Empty } from '../components'
import { fmtDate, fmtEuro, initials } from '../utils'

function MemberForm({ initial = {}, onSubmit, onCancel, title }) {
  const s = useStore()
  const [f, setF] = useState({
    prenom: initial.prenom || '', nom: initial.nom || '', email: initial.email || '',
    tel: initial.tel || '', dateNaissance: initial.dateNaissance || '',
    categorie: initial.categorie || 'Séniors', section: initial.section || '',
    adresse: initial.adresse || '', contactUrgence: initial.contactUrgence || '',
    telUrgence: initial.telUrgence || '', notes: initial.notes || '',
  })
  const set = (k) => (e) => setF((f) => ({ ...f, [k]: e.target.value }))
  const ok = f.prenom.trim() && f.nom.trim()
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (ok) onSubmit(f) }}>
      <div className="form-grid">
        <Field label="Prénom *"><input required value={f.prenom} onChange={set('prenom')} /></Field>
        <Field label="Nom *"><input required value={f.nom} onChange={set('nom')} /></Field>
        <Field label="Date de naissance"><input type="date" value={f.dateNaissance} onChange={set('dateNaissance')} /></Field>
        <Field label="Catégorie">
          <select value={f.categorie} onChange={set('categorie')}>
            {s.settings.categories.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Section / équipe">
          <input value={f.section} onChange={set('section')} list="sections-list" placeholder="Équipe 1…" />
          <datalist id="sections-list">
            {s.settings.sections.map((c) => <option key={c} value={c} />)}
          </datalist>
        </Field>
        <Field label="Téléphone"><input value={f.tel} onChange={set('tel')} /></Field>
        <Field label="E-mail"><input type="email" value={f.email} onChange={set('email')} /></Field>
        <Field label="Adresse"><input value={f.adresse} onChange={set('adresse')} /></Field>
        <Field label="Contact d’urgence"><input value={f.contactUrgence} onChange={set('contactUrgence')} /></Field>
        <Field label="Tél. urgence"><input value={f.telUrgence} onChange={set('telUrgence')} /></Field>
      </div>
      <Field label="Notes (santé, autorisations…)"><textarea rows={2} value={f.notes} onChange={set('notes')} /></Field>
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Annuler</button>
        <button type="submit" className="btn" disabled={!ok}>{title}</button>
      </div>
    </form>
  )
}

function MemberDetail({ id, onClose }) {
  const s = useStore()
  const m = s.memberOf(id)
  const [showFiche, setShowFiche] = useState(false)
  if (!m) return null
  const licences = s.licences.filter((l) => l.memberId === id)
  const paiements = s.paiements.filter((p) => p.memberId === id)
  const cert = s.certOf(id)
  const certSt = s.certStatut(id)
  const certTone = { valide: 'vert', bientot: 'orange', expire: 'rouge', absent: 'gris' }[certSt]
  const certLabel = { valide: 'Valide', bientot: 'Bientôt expiré', expire: 'Expiré', absent: 'Aucun' }[certSt]

  return (
    <Modal title={`${m.prenom} ${m.nom}`} onClose={onClose} wide>
      <div className="detail-head">
        <div className="avatar big">{initials(m.prenom, m.nom)}</div>
        <div>
          <div className="muted">{m.categorie} · {m.section || 'Sans section'}</div>
          <div className="muted small">{m.email || '—'} · {m.tel || '—'}</div>
          <Badge tone={m.statut === 'actif' ? 'vert' : 'gris'}>{m.statut === 'actif' ? 'Actif' : 'Inactif'}</Badge>
        </div>
      </div>

      <div className="detail-grid">
        <section>
          <h4>🪪 Licences</h4>
          {licences.length === 0 && <p className="muted small">Aucune licence.</p>}
          {licences.map((l) => (
            <div key={l.id} className="row">
              <span>{l.type} · {l.saison}</span>
              <Badge tone={{ validee: 'vert', demandee: 'orange', brouillon: 'gris', refusee: 'rouge' }[l.statut]}>{l.statut}</Badge>
            </div>
          ))}
          <button className="btn btn-ghost small" onClick={() => {
            s.addLicence({ memberId: id, saison: s.settings.saison, type: 'Loisir', statut: 'brouillon', numero: '', dateDemande: s.todayStr, dateValidation: null })
          }}>+ Demande de licence</button>
        </section>

        <section>
          <h4>🩺 Certificat médical</h4>
          <p><Badge tone={certTone}>{certLabel}</Badge> {cert && <span className="muted small"> jusqu’au {fmtDate(cert.dateExpiration)}</span>}</p>
          {certSt !== 'valide' && (
            <button className="btn btn-ghost small" onClick={() =>
              s.addCertificat({ memberId: id, dateVisite: s.todayStr, dateExpiration: s.todayStr, medecin: '', niveau: 'PPS' })
            }>Déposer (valable 1 an)</button>
          )}
        </section>

        <section>
          <h4>💳 Paiements</h4>
          {paiements.length === 0 && <p className="muted small">Aucun paiement.</p>}
          {paiements.map((p) => (
            <div key={p.id} className="row">
              <span>{p.libelle} — {fmtEuro(p.montant)}</span>
              <Badge tone={{ paye: 'vert', en_attente: 'orange', annule: 'gris' }[p.statut]}>{p.statut.replace('_', ' ')}</Badge>
            </div>
          ))}
          <div className="row total"><span>Solde</span><b>{fmtEuro(s.solde(id))}</b></div>
          <div className="row total"><span>Reste dû</span><b className="danger">{fmtEuro(s.impaye(id))}</b></div>
        </section>
      </div>

      {m.notes && <p className="muted small">📝 {m.notes}</p>}

      <div className="form-actions">
        {!s.users.some((u) => u.memberId === id) && (
          <button className="btn btn-ghost" onClick={() => s.createAccountForMember(id)}>🔑 Créer un compte adhérent</button>
        )}
        <button className="btn btn-ghost" onClick={() => setShowFiche(true)}>🖨️ Fiche d’inscription</button>
        <button
          className="btn btn-danger"
          onClick={() => { if (confirm(`Supprimer ${m.prenom} ${m.nom} ?`)) { s.deleteMember(id); onClose() } }}
        >Supprimer</button>
      </div>

      {showFiche && <FichePrint m={m} onClose={() => setShowFiche(false)} />}
    </Modal>
  )
}

export function FichePrint({ m, onClose }) {
  const s = useStore()
  const cert = s.certOf(m.id)
  return (
    <Modal title="Fiche d’inscription" onClose={onClose} wide>
      <div className="fiche" id="fiche-print">
        <div className="fiche-head">
          <h2>{s.settings.clubName}</h2>
          <p>Fiche d’inscription — Saison {s.settings.saison}</p>
        </div>
        <table className="fiche-table">
          <tbody>
            <tr><th>Adhérent</th><td>{m.prenom} {m.nom}</td></tr>
            <tr><th>Date de naissance</th><td>{fmtDate(m.dateNaissance)}</td></tr>
            <tr><th>Catégorie / Section</th><td>{m.categorie} — {m.section || '—'}</td></tr>
            <tr><th>Adresse</th><td>{m.adresse || '—'}</td></tr>
            <tr><th>Téléphone</th><td>{m.tel || '—'}</td></tr>
            <tr><th>E-mail</th><td>{m.email || '—'}</td></tr>
            <tr><th>Contact d’urgence</th><td>{m.contactUrgence || '—'} {m.telUrgence ? `(${m.telUrgence})` : ''}</td></tr>
            <tr><th>Cotisation</th><td>{fmtEuro(s.settings.cotisation)}</td></tr>
            <tr><th>{s.settings.certificatLabel}</th><td>{cert ? `Déposé — valable jusqu’au ${fmtDate(cert.dateExpiration)}` : (s.settings.certificatRequis ? 'À fournir' : 'Facultatif')}</td></tr>
            <tr><th>Observations</th><td>{m.notes || '—'}</td></tr>
          </tbody>
        </table>
        <div className="fiche-sign">
          <div>
            <p>Fait à ____________ , le ____ / ____ / ______</p>
            <p>Signature de l’adhérent (ou responsable légal) :</p>
          </div>
          <div>
            <p>Le responsable du club :</p>
          </div>
        </div>
        <p className="fiche-foot">Document généré par Club Manager — données conservées localement.</p>
      </div>
      <div className="form-actions no-print">
        <button className="btn btn-ghost" onClick={onClose}>Fermer</button>
        <button className="btn" onClick={() => window.print()}>🖨️ Imprimer / PDF</button>
      </div>
    </Modal>
  )
}

export default function Adherents() {
  const s = useStore()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const [adding, setAdding] = useState(false)
  const [detail, setDetail] = useState(null)
  const [editing, setEditing] = useState(null)

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return s.members.filter((m) =>
      (!cat || m.categorie === cat) &&
      (!needle || `${m.prenom} ${m.nom} ${m.email}`.toLowerCase().includes(needle))
    )
  }, [s, q, cat])

  return (
    <div className="page">
      <div className="page-head">
        <h2>Adhérents ({list.length})</h2>
        <button className="btn" onClick={() => setAdding(true)}>+ Nouvel adhérent</button>
      </div>

      <div className="filters">
        <input placeholder="Rechercher nom, prénom, e-mail…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">Toutes catégories</option>
          {s.settings.categories.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>

      {list.length === 0 ? (
        <Empty> Aucun adhérent trouvé.</Empty>
      ) : (
        <div className="list">
          {list.map((m) => {
            const certSt = s.certStatut(m.id)
            return (
              <div key={m.id} className="list-item" onClick={() => setDetail(m.id)}>
                <div className="avatar">{initials(m.prenom, m.nom)}</div>
                <div className="list-main">
                  <b>{m.prenom} {m.nom}</b>
                  <span className="muted small">{m.categorie} · {m.section || '—'}</span>
                </div>
                <div className="list-badges" onClick={(e) => e.stopPropagation()}>
                  {s.impaye(m.id) > 0 && <Badge tone="orange">{fmtEuro(s.impaye(m.id))} dû</Badge>}
                  <Badge tone={{ valide: 'vert', bientot: 'orange', expire: 'rouge', absent: 'gris' }[certSt]}>
                    {{ valide: 'Certif. OK', bientot: 'Certif. ⚠', expire: 'Certif. ✗', absent: 'Sans certif.' }[certSt]}
                  </Badge>
                  <button className="icon-btn" onClick={() => setEditing(m.id)} aria-label="Modifier">✏️</button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {adding && (
        <Modal title="Nouvel adhérent" onClose={() => setAdding(false)} wide>
          <MemberForm
            title="Créer l’adhérent"
            onCancel={() => setAdding(false)}
            onSubmit={(f) => { s.addMember(f); setAdding(false) }}
          />
        </Modal>
      )}

      {editing && (
        <Modal title="Modifier l’adhérent" onClose={() => setEditing(null)} wide>
          <MemberForm
            initial={s.memberOf(editing) || {}}
            title="Enregistrer"
            onCancel={() => setEditing(null)}
            onSubmit={(f) => { s.updateMember(editing, f); setEditing(null) }}
          />
        </Modal>
      )}

      {detail && <MemberDetail id={detail} onClose={() => setDetail(null)} />}
    </div>
  )
}
