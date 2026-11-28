import { useState } from 'react'
import { useStore } from '../store'

export default function Login() {
  const s = useStore()
  const [email, setEmail] = useState('')
  const [pass, setPass] = useState('')
  const [erreur, setErreur] = useState('')

  const submit = (e) => {
    e.preventDefault()
    const res = s.login(email, pass)
    if (!res.ok) setErreur(res.erreur)
  }

  const demo = (mail, mdp) => {
    setEmail(mail)
    setPass(mdp)
    s.login(mail, mdp)
  }

  return (
    <div className="login-wrap">
      <div className="login-card">
        <div className="login-brand">
          <span className="brand-badge big">CM</span>
          <h1>{s.settings.clubName}</h1>
          <p className="muted">Espace de gestion du club — saison {s.settings.saison}</p>
        </div>

        <form onSubmit={submit}>
          <label className="field">
            <span className="field-label">E-mail</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vous@club.fr" required />
          </label>
          <label className="field">
            <span className="field-label">Mot de passe</span>
            <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} placeholder="••••••" required />
          </label>
          {erreur && <p className="login-error">⚠️ {erreur}</p>}
          <button className="btn full" type="submit">Se connecter</button>
        </form>

        <div className="login-demo">
          <p className="muted small">Comptes de démonstration :</p>
          <div className="demo-row">
            <button className="btn btn-ghost small" onClick={() => demo('bureau@club.fr', 'admin')}>
              🛡️ Bureau (admin)
            </button>
            <button className="btn btn-ghost small" onClick={() => demo('lea.martin@mail.fr', 'demo')}>
              🙋 Adhérent (Léa Martin)
            </button>
          </div>
          <p className="muted small">bureau@club.fr / admin — ou l’e-mail d’un adhérent / demo</p>
        </div>
      </div>
    </div>
  )
}
