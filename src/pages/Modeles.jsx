import { useState } from 'react'
import { useStore } from '../store'
import { MODELES, modeleById } from '../modeles'
import { Badge, Field } from '../components'
import { fmtEuro } from '../utils'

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

export default function Modeles() {
  const s = useStore()
  const actuel = modeleById(s.settings.modeleId)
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
    const mo = modeleById(id)
    if (confirm(`Appliquer le modèle « ${mo.nom} » ?\n\nCela remplace les catégories, sections, types de licences et tarifs. Les adhérents existants sont conservés.`)) {
      s.applyModele(id)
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

      <div className="modele-grid">
        {MODELES.map((mo) => (
          <div key={mo.id} className={`card modele-card ${mo.id === s.settings.modeleId ? 'current' : ''}`}>
            <div className="modele-head">
              <span className="modele-icon">{mo.icon}</span>
              <div>
                <b>{mo.nom}</b>
                {mo.id === s.settings.modeleId && <div><Badge tone="vert">Actuel</Badge></div>}
              </div>
            </div>
            <p className="muted small">{mo.description}</p>
            <div className="modele-meta">
              <span className="muted small">🏷️ {mo.categories.length} catégories · {mo.sections.length} sections</span>
              <span className="muted small">💳 {fmtEuro(mo.cotisation)} + licence {fmtEuro(mo.tarifLicence)}</span>
              <span className="muted small">{mo.certificatRequis ? '🩺 Certificat obligatoire' : '📄 Certificat facultatif'}</span>
            </div>
            {mo.id !== s.settings.modeleId && (
              <button className="btn small" onClick={() => apply(mo.id)}>Appliquer ce modèle</button>
            )}
          </div>
        ))}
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
    </div>
  )
}
