import { useRef, useState } from 'react'
import { useStore } from '../store'
import { MODELES } from '../modeles'
import { Badge, Field, Modal } from '../components'
import { fmtEuro } from '../utils'

const CONFIG_KEYS = ['clubName', 'saison', 'modeleId', 'cotisation', 'tarifLicence', 'categories', 'sections', 'typesLicence', 'certificatRequis', 'certificatLabel']

function ListEditor({ label, items, onChange }) {
  const [v, setV] = useState('')
  const add = () => {
    const item = v.trim()
    if (item && !items.includes(item)) onChange([...items, item])
    setV('')
  }
  return (
    <div className="list-editor">
      <span className="field-label">{label}</span>
      <div className="tag-row">
        {items.map((item) => (
          <span key={item} className="tag">
            {item}
            <button className="tag-x" onClick={() => onChange(items.filter((x) => x !== item))} aria-label={`Retirer ${item}`}>✕</button>
          </span>
        ))}
      </div>
      <div className="tag-add">
        <input
          value={v}
          onChange={(e) => setV(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add() } }}
          placeholder={`Ajouter à « ${label.toLowerCase()} »…`}
        />
        <button className="btn btn-ghost small" onClick={add} disabled={!v.trim()}>+</button>
      </div>
    </div>
  )
}

function NewModelePerso({ onClose }) {
  const s = useStore()
  const [f, setF] = useState({
    nom: '', icon: '🏅', description: '',
    cotisation: s.settings.cotisation, tarifLicence: s.settings.tarifLicence,
    certificatRequis: true, certificatLabel: 'Certificat médical',
    categories: [...s.settings.categories], sections: [...s.settings.sections],
    typesLicence: [...s.settings.typesLicence],
  })
  const set = (k) => (e) => setF((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))
  const ok = f.nom.trim()
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (ok) { s.saveModelePerso(f); onClose() } }}>
      <p className="muted small">Partez de la configuration actuelle et ajustez librement.</p>
      <div className="form-grid">
        <Field label="Nom du modèle *"><input value={f.nom} onChange={set('nom')} placeholder="Escalade, Yoga, Échecs…" /></Field>
        <Field label="Icône (emoji)"><input value={f.icon} onChange={set('icon')} maxLength={4} /></Field>
        <Field label="Cotisation (€)"><input type="number" min="0" value={f.cotisation} onChange={set('cotisation')} /></Field>
        <Field label="Tarif licence (€)"><input type="number" min="0" value={f.tarifLicence} onChange={set('tarifLicence')} /></Field>
        <Field label="Document de santé"><input value={f.certificatLabel} onChange={set('certificatLabel')} /></Field>
        <Field label="Document obligatoire">
          <label className="check">
            <input type="checkbox" checked={f.certificatRequis} onChange={set('certificatRequis')} />
            <span>Exiger ce document pour valider les licences</span>
          </label>
        </Field>
      </div>
      <Field label="Description"><input value={f.description} onChange={set('description')} /></Field>
      <ListEditor label="Catégories d'âge" items={f.categories} onChange={(list) => setF((f) => ({ ...f, categories: list }))} />
      <ListEditor label="Sections / équipes" items={f.sections} onChange={(list) => setF((f) => ({ ...f, sections: list }))} />
      <ListEditor label="Types de licences" items={f.typesLicence} onChange={(list) => setF((f) => ({ ...f, typesLicence: list }))} />
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onClose}>Annuler</button>
        <button type="submit" className="btn" disabled={!ok}>Créer le modèle</button>
      </div>
    </form>
  )
}

export default function Modeles() {
  const s = useStore()
  const fileRef = useRef(null)
  const [adding, setAdding] = useState(false)
  const [erreurImport, setErreurImport] = useState('')
  const tous = [...MODELES, ...(s.modelesPerso || [])]
  const actuel = tous.find((m) => m.id === s.settings.modeleId) || tous[0]
  const [settings, setSettings] = useState({
    clubName: s.settings.clubName, saison: s.settings.saison,
    cotisation: s.settings.cotisation, tarifLicence: s.settings.tarifLicence,
    certificatLabel: s.settings.certificatLabel,
  })
  const set = (k) => (e) => setSettings((f) => ({ ...f, [k]: e.target.value }))
  const dirty = JSON.stringify(settings) !== JSON.stringify({
    clubName: s.settings.clubName, saison: s.settings.saison,
    cotisation: s.settings.cotisation, tarifLicence: s.settings.tarifLicence,
    certificatLabel: s.settings.certificatLabel,
  })

  const apply = (id) => {
    const mo = tous.find((m) => m.id === id)
    if (confirm(`Appliquer le modèle « ${mo.nom} » ?\n\nCela remplace les catégories, sections, types de licences et tarifs. Les adhérents existants sont conservés.`)) {
      s.applyModele(id)
    }
  }

  const telecharger = (nomFichier, contenu) => {
    const url = URL.createObjectURL(new Blob([contenu], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = nomFichier
    a.click()
    URL.revokeObjectURL(url)
  }

  const exporterConfig = () => {
    const cfg = {}
    CONFIG_KEYS.forEach((k) => { cfg[k] = s.settings[k] })
    cfg.modelesPerso = s.modelesPerso
    telecharger(`configuration-${s.settings.clubName.toLowerCase().replace(/\s+/g, '-')}.json`, JSON.stringify({ type: 'club-manager-config', version: 1, config: cfg }, null, 2))
  }

  const exporterSauvegarde = () => {
    telecharger(`sauvegarde-${s.settings.clubName.toLowerCase().replace(/\s+/g, '-')}.json`, s.exportJson())
  }

  const importer = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    setErreurImport('')
    if (!file) return
    try {
      const data = JSON.parse(await file.text())
      if (data.type !== 'club-manager-config' || !data.config) {
        setErreurImport('Fichier non reconnu : utilisez un fichier exporté depuis « Exporter la configuration ».')
        return
      }
      const cfg = data.config
      if (confirm('Importer cette configuration ? Les catégories, sections, licences, tarifs et modèles personnalisés actuels seront remplacés. Les adhérents sont conservés.')) {
        s.updateSettings(Object.fromEntries(CONFIG_KEYS.filter((k) => cfg[k] !== undefined).map((k) => [k, cfg[k]])))
        ;(cfg.modelesPerso || []).forEach((m) => s.saveModelePerso(m))
      }
    } catch {
      setErreurImport('Fichier JSON invalide.')
    }
  }

  return (
    <div className="page">
      <h2>⚙️ Modèles de club</h2>
      <p className="muted small">
        L’app est pluridisciplinaire : choisissez un modèle de sport pour pré-configurer
        catégories, sections, types de licences, tarifs et certificat. Tout reste modifiable ensuite.
        Modèle actuel : <Badge tone="bleu">{actuel.icon} {actuel.nom}</Badge>
      </p>

      <div className="card import-export">
        <h3>📤 Configuration</h3>
        <div className="row-actions">
          <button className="btn btn-ghost small" onClick={exporterConfig}>⬇️ Exporter la configuration</button>
          <button className="btn btn-ghost small" onClick={() => fileRef.current?.click()}>⬆️ Importer une configuration</button>
          <button className="btn btn-ghost small" onClick={exporterSauvegarde}>💾 Sauvegarde complète (adhérents inclus)</button>
          <input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={importer} />
        </div>
        {erreurImport && <p className="login-error">⚠️ {erreurImport}</p>}
        <p className="muted small">Partagez la configuration entre clubs de la même discipline, ou sauvegardez/restaurez vos données.</p>
      </div>

      <div className="page-head">
        <h3 style={{ display: 'inline' }}>Galerie ({tous.length})</h3>
        <button className="btn small" onClick={() => setAdding(true)}>➕ Créer un modèle personnalisé</button>
      </div>

      <div className="modele-grid">
        {tous.map((mo) => {
          const perso = mo.id.startsWith('perso-')
          return (
            <div key={mo.id} className={`card modele-card ${mo.id === s.settings.modeleId ? 'current' : ''}`}>
              <div className="modele-head">
                <span className="modele-icon">{mo.icon}</span>
                <div>
                  <b>{mo.nom}</b>
                  <div>
                    {mo.id === s.settings.modeleId && <Badge tone="vert">Actuel</Badge>}
                    {perso && <Badge tone="orange">Personnalisé</Badge>}
                  </div>
                </div>
              </div>
              {mo.description && <p className="muted small">{mo.description}</p>}
              <div className="modele-meta">
                <span className="muted small">🏷️ {mo.categories.length} catégories · {mo.sections.length} sections</span>
                <span className="muted small">💳 {fmtEuro(mo.cotisation)} + licence {fmtEuro(mo.tarifLicence)}</span>
                <span className="muted small">{mo.certificatRequis ? '🩺 Document de santé obligatoire' : '📄 Document de santé facultatif'}</span>
              </div>
              <div className="row-actions">
                {mo.id !== s.settings.modeleId && (
                  <button className="btn small" onClick={() => apply(mo.id)}>Appliquer</button>
                )}
                {perso && (
                  <button className="btn btn-ghost small danger" onClick={() => { if (confirm(`Supprimer le modèle « ${mo.nom} » ?`)) s.deleteModelePerso(mo.id) }}>🗑️</button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      <div className="card">
        <h3>🔧 Configuration actuelle</h3>
        <div className="form-grid">
          <Field label="Nom du club"><input value={settings.clubName} onChange={set('clubName')} /></Field>
          <Field label="Saison"><input value={settings.saison} onChange={set('saison')} /></Field>
          <Field label="Cotisation (€)"><input type="number" min="0" value={settings.cotisation} onChange={set('cotisation')} /></Field>
          <Field label="Tarif licence (€)"><input type="number" min="0" value={settings.tarifLicence} onChange={set('tarifLicence')} /></Field>
          <Field label="Intitulé du certificat / document de santé">
            <input value={settings.certificatLabel} onChange={set('certificatLabel')} />
          </Field>
          <Field label="Certificat obligatoire">
            <label className="check">
              <input
                type="checkbox"
                checked={s.settings.certificatRequis}
                onChange={(e) => s.updateSettings({ certificatRequis: e.target.checked })}
              />
              <span>Exiger un {s.settings.certificatLabel.toLowerCase()} pour valider les licences</span>
            </label>
          </Field>
        </div>

        <ListEditor
          label="Catégories d'âge"
          items={s.settings.categories}
          onChange={(list) => s.setSettingList('categories', list)}
        />
        <ListEditor
          label="Sections / équipes"
          items={s.settings.sections}
          onChange={(list) => s.setSettingList('sections', list)}
        />
        <ListEditor
          label="Types de licences"
          items={s.settings.typesLicence}
          onChange={(list) => s.setSettingList('typesLicence', list)}
        />

        <div className="form-actions">
          <button className="btn" disabled={!dirty} onClick={() => s.updateSettings({
            clubName: settings.clubName.trim() || 'Mon club',
            saison: settings.saison.trim(),
            cotisation: Number(settings.cotisation) || 0,
            tarifLicence: Number(settings.tarifLicence) || 0,
            certificatLabel: settings.certificatLabel.trim() || 'Certificat médical',
          })}>Enregistrer la configuration</button>
        </div>
      </div>

      {adding && <Modal title="Créer un modèle personnalisé" onClose={() => setAdding(false)} wide><NewModelePerso onClose={() => setAdding(false)} /></Modal>}
    </div>
  )
}
