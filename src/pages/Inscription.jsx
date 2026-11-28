import { useState } from 'react'
import { useStore } from '../store'
import { Field } from '../components'
import { fmtEuro } from '../utils'

const CATEGORIES = ['U9', 'U11', 'U13', 'U15', 'U17', 'U19', 'Séniors', 'Vétérans', 'Loisirs']

const EMPTY = {
  prenom: '', nom: '', dateNaissance: '', categorie: 'Séniors', section: '',
  adresse: '', tel: '', email: '', contactUrgence: '', telUrgence: '',
  licenceType: 'Loisir', certificatFourni: false, consentement: false, notes: '',
}

export default function Inscription() {
  const s = useStore()
  const [f, setF] = useState(EMPTY)
  const set = (k) => (e) =>
    setF((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))
  const total = s.settings.cotisation + s.settings.tarifLicence
  const ok = f.prenom.trim() && f.nom.trim() && f.consentement

  const submit = (e) => {
    e.preventDefault()
    if (!ok) return
    s.addMember(f)
    const created = s.members[0]
    s.addLicence({
      memberId: created.id, saison: s.settings.saison, type: f.licenceType,
      statut: 'demandee', numero: '', dateDemande: s.todayStr, dateValidation: null,
    })
    s.addPaiement({
      memberId: created.id, libelle: 'Cotisation saison', montant: s.settings.cotisation,
      type: 'cotisation', methode: '', date: s.todayStr, statut: 'en_attente',
    })
    s.addPaiement({
      memberId: created.id, libelle: `Licence ${f.licenceType}`, montant: s.settings.tarifLicence,
      type: 'licence', methode: '', date: s.todayStr, statut: 'en_attente',
    })
    if (f.certificatFourni) {
      s.addCertificat({ memberId: created.id, dateVisite: s.todayStr, dateExpiration: s.todayStr, medecin: '', niveau: 'PPS' })
    }
    s.notify('Inscription enregistrée', `${f.prenom} ${f.nom} a été inscrit(e). Fiche, licence et paiements créés.`, 'info')
    setF(EMPTY)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="page">
      <h2>Fiche d’inscription</h2>
      <p className="muted">Complétez la fiche : l’adhérent, sa licence et ses paiements sont créés automatiquement.</p>

      <form className="card" onSubmit={submit}>
        <h3>🧑 Adhérent</h3>
        <div className="form-grid">
          <Field label="Prénom *"><input required value={f.prenom} onChange={set('prenom')} /></Field>
          <Field label="Nom *"><input required value={f.nom} onChange={set('nom')} /></Field>
          <Field label="Date de naissance"><input type="date" value={f.dateNaissance} onChange={set('dateNaissance')} /></Field>
          <Field label="Catégorie">
            <select value={f.categorie} onChange={set('categorie')}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Section / équipe"><input value={f.section} onChange={set('section')} /></Field>
          <Field label="Adresse"><input value={f.adresse} onChange={set('adresse')} /></Field>
          <Field label="Téléphone"><input value={f.tel} onChange={set('tel')} /></Field>
          <Field label="E-mail"><input type="email" value={f.email} onChange={set('email')} /></Field>
          <Field label="Contact d’urgence"><input value={f.contactUrgence} onChange={set('contactUrgence')} /></Field>
          <Field label="Tél. urgence"><input value={f.telUrgence} onChange={set('telUrgence')} /></Field>
        </div>

        <h3>🪪 Licence & certificat</h3>
        <div className="form-grid">
          <Field label="Type de licence">
            <select value={f.licenceType} onChange={set('licenceType')}>
              {['Loisir', 'Compétition', 'École de sport', 'Entraîneur', 'Dirigeant'].map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
          <Field label="Certificat médical">
            <label className="check">
              <input type="checkbox" checked={f.certificatFourni} onChange={set('certificatFourni')} />
              <span>Le certificat médical est déposé aujourd’hui</span>
            </label>
          </Field>
        </div>

        <Field label="Observations (santé, autorisations…)"><textarea rows={2} value={f.notes} onChange={set('notes')} /></Field>

        <div className="recap">
          <div className="row"><span>Cotisation</span><span>{fmtEuro(s.settings.cotisation)}</span></div>
          <div className="row"><span>Licence {f.licenceType}</span><span>{fmtEuro(s.settings.tarifLicence)}</span></div>
          <div className="row total"><b>Total à régler</b><b>{fmtEuro(total)}</b></div>
        </div>

        <label className="check">
          <input type="checkbox" checked={f.consentement} onChange={set('consentement')} />
          <span>J’accepte le règlement intérieur du club et j’autorise la prise de contact en cas d’urgence. *</span>
        </label>

        <div className="form-actions">
          <button type="submit" className="btn" disabled={!ok}>✅ Valider l’inscription</button>
        </div>
      </form>
    </div>
  )
}
