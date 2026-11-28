import { useState } from 'react'
import { useStore } from '../store'
import { Badge, Field, Empty, Modal } from '../components'
import { initials } from '../utils'

const ROLES = { admin: 'Bureau (admin)', adherent: 'Adhérent' }

function NewUser({ onClose }) {
  const s = useStore()
  const [f, setF] = useState({ email: '', pass: '', role: 'adherent', memberId: '' })
  const set = (k) => (e) => setF((f) => ({ ...f, [k]: e.target.value }))
  const libre = (email) => !s.users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())
  const ok = f.email.includes('@') && f.pass.length >= 4 && libre(f.email) && (f.role === 'admin' || f.memberId)
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (ok) { s.createUser({ ...f, memberId: f.role === 'admin' ? null : f.memberId }); onClose() } }}>
      <Field label="E-mail *">
        <input type="email" value={f.email} onChange={set('email')} />
        {!libre(f.email) && f.email && <span className="login-error">Ce compte existe déjà.</span>}
      </Field>
      <Field label="Mot de passe * (4 caractères min.)"><input type="text" value={f.pass} onChange={set('pass')} /></Field>
      <Field label="Rôle *">
        <select value={f.role} onChange={set('role')}>
          <option value="adherent">Adhérent</option>
          <option value="admin">Bureau (admin)</option>
        </select>
      </Field>
      {f.role === 'adherent' && (
        <Field label="Fiche adhérent liée *">
          <select value={f.memberId} onChange={set('memberId')}>
            <option value="">— Choisir —</option>
            {s.members.map((m) => (
              <option key={m.id} value={m.id}>{m.prenom} {m.nom}</option>
            ))}
          </select>
        </Field>
      )}
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onClose}>Annuler</button>
        <button type="submit" className="btn" disabled={!ok}>Créer le compte</button>
      </div>
    </form>
  )
}

export default function Users() {
  const s = useStore()
  const [adding, setAdding] = useState(false)
  const memberOfUser = (u) => (u.memberId ? s.memberOf(u.memberId) : null)

  return (
    <div className="page">
      <div className="page-head">
        <h2>🔐 Utilisateurs & rôles ({s.users.length})</h2>
        <button className="btn" onClick={() => setAdding(true)}>+ Nouveau compte</button>
      </div>
      <p className="muted small">Le rôle <b>Bureau (admin)</b> donne accès à la gestion complète ; le rôle <b>Adhérent</b> ouvre l’espace personnel (ma licence, mes paiements, news, chat).</p>

      <div className="list">
        {s.users.map((u) => {
          const m = memberOfUser(u)
          return (
            <div key={u.id} className="list-item">
              <div className="avatar">{u.role === 'admin' ? '🛡️' : m ? initials(m.prenom, m.nom) : '👤'}</div>
              <div className="list-main">
                <b>{m ? `${m.prenom} ${m.nom}` : 'Bureau'}</b>
                <span className="muted small">{u.email}{u.role === 'adherent' && !m ? ' · compte sans fiche liée' : ''}</span>
              </div>
              <div className="list-badges">
                <Badge tone={u.role === 'admin' ? 'bleu' : 'gris'}>{ROLES[u.role]}</Badge>
                <Badge tone={u.actif ? 'vert' : 'rouge'}>{u.actif ? 'Actif' : 'Désactivé'}</Badge>
                <select
                  className="role-select"
                  value={u.role}
                  onChange={(e) => s.setUserRole(u.id, e.target.value)}
                  disabled={u.id === s.currentUser?.id}
                  title={u.id === s.currentUser?.id ? 'Vous ne pouvez pas changer votre propre rôle' : ''}
                >
                  <option value="adherent">Adhérent</option>
                  <option value="admin">Bureau</option>
                </select>
                <button className="btn btn-ghost small" onClick={() => {
                  const pass = prompt(`Nouveau mot de passe pour ${u.email} :`)
                  if (pass && pass.length >= 4) s.resetUserPass(u.id, pass)
                }}>🔑</button>
                <button className="btn btn-ghost small" onClick={() => s.setUserActif(u.id, !u.actif)} disabled={u.id === s.currentUser?.id}>
                  {u.actif ? '🚫 Désactiver' : '✅ Réactiver'}
                </button>
                <button className="btn btn-ghost small danger" onClick={() => { if (confirm(`Supprimer le compte ${u.email} ?`)) s.deleteUser(u.id) }} disabled={u.id === s.currentUser?.id}>🗑️</button>
              </div>
            </div>
          )
        })}
      </div>

      {s.users.length === 0 && <Empty icon="🔐">Aucun compte utilisateur.</Empty>}

      {adding && <Modal title="Nouveau compte utilisateur" onClose={() => setAdding(false)} wide><NewUser onClose={() => setAdding(false)} /></Modal>}
    </div>
  )
}
