import { useState } from 'react'
import { useStore } from '../store'
import { Badge, Field, Empty } from '../components'
import { fmtDate } from '../utils'

export default function News() {
  const s = useStore()
  const [adding, setAdding] = useState(false)
  const [f, setF] = useState({ titre: '', contenu: '', pinned: false })
  const set = (k) => (e) => setF((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  const submit = (e) => {
    e.preventDefault()
    if (!f.titre.trim()) return
    s.addNews({ ...f, auteur: s.me })
    setF({ titre: '', contenu: '', pinned: false })
    setAdding(false)
  }

  return (
    <div className="page">
      <div className="page-head">
        <h2>📰 Actualités</h2>
        {s.isAdmin && (
          <button className="btn" onClick={() => setAdding(!adding)}>{adding ? 'Fermer' : '+ Publier'}</button>
        )}
      </div>

      {adding && (
        <form className="card" onSubmit={submit}>
          <Field label="Titre"><input value={f.titre} onChange={set('titre')} placeholder="Titre de l’annonce…" /></Field>
          <Field label="Contenu"><textarea rows={4} value={f.contenu} onChange={set('contenu')} /></Field>
          <label className="check">
            <input type="checkbox" checked={f.pinned} onChange={set('pinned')} />
            <span>Épingler en haut</span>
          </label>
          <div className="form-actions">
            <button className="btn" disabled={!f.titre.trim()}>Publier</button>
          </div>
        </form>
      )}

      {s.news.length === 0 ? (
        <Empty icon="📰">Aucune actualité pour le moment.</Empty>
      ) : (
        <div className="news-list">
          {[...s.news]
            .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.date - a.date)
            .map((n) => (
              <article key={n.id} className="card news-card">
                <div className="news-head">
                  <h3>{n.titre}</h3>
                  {n.pinned && <Badge tone="bleu">Épinglé</Badge>}
                </div>
                <p>{n.contenu}</p>
                <div className="news-foot">
                  <span className="muted small">{n.auteur} — {fmtDate(n.date)}</span>
                  {s.isAdmin && (
                    <button className="icon-btn" onClick={() => s.deleteNews(n.id)} aria-label="Supprimer">🗑️</button>
                  )}
                </div>
              </article>
            ))}
        </div>
      )}
    </div>
  )
}
