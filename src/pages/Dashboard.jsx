import { useMemo } from 'react'
import { useStore } from '../store'
import { Stat, Badge, Empty } from '../components'
import { fmtDate, fmtEuro } from '../utils'

export default function Dashboard({ go }) {
  const s = useStore()
  const kpi = useMemo(() => {
    const licencesValidees = s.licences.filter((l) => l.statut === 'validee').length
    const attente = s.paiements.filter((p) => p.statut === 'en_attente')
    const recette = s.paiements.filter((p) => p.statut === 'paye').reduce((a, p) => a + p.montant, 0)
    const impayes = attente.reduce((a, p) => a + p.montant, 0)
    return {
      adherents: s.members.filter((m) => m.statut === 'actif').length,
      licencesValidees,
      enAttente: attente.length,
      recette,
      impayes,
      certsAlerte: s.members.filter((m) => ['bientot', 'expire', 'absent'].includes(s.certStatut(m.id))).length,
    }
  }, [s])

  const alertes = useMemo(() => {
    const list = []
    s.members.forEach((m) => {
      const st = s.certStatut(m.id)
      if (st === 'absent') list.push({ icon: '🩺', texte: `${m.prenom} ${m.nom} — certificat médical manquant`, tone: 'rouge', page: 'certificats' })
      else if (st === 'expire') list.push({ icon: '⌛', texte: `${m.prenom} ${m.nom} — certificat expiré le ${fmtDate(s.certOf(m.id).dateExpiration)}`, tone: 'rouge', page: 'certificats' })
      else if (st === 'bientot') list.push({ icon: '🩺', texte: `${m.prenom} ${m.nom} — certificat bientôt expiré (${fmtDate(s.certOf(m.id).dateExpiration)})`, tone: 'orange', page: 'certificats' })
    })
    s.paiements.filter((p) => p.statut === 'en_attente').forEach((p) => {
      list.push({ icon: '💳', texte: `${s.nameOf(p.memberId)} — ${p.libelle} (${fmtEuro(p.montant)}) en attente`, tone: 'orange', page: 'paiements' })
    })
    s.licences.filter((l) => l.statut === 'demandee').forEach((l) => {
      list.push({ icon: '🪪', texte: `${s.nameOf(l.memberId)} — licence ${l.type} à valider`, tone: 'orange', page: 'licences' })
    })
    return list
  }, [s])

  return (
    <div className="page">
      <h2>Tableau de bord</h2>
      <p className="muted">Saison {s.settings.saison} — {s.settings.clubName}</p>

      <div className="stats-grid">
        <Stat label="Adhérents actifs" value={kpi.adherents} tone="bleu" />
        <Stat label="Licences validées" value={kpi.licencesValidees} tone="vert" />
        <Stat label="Dossiers en attente" value={kpi.enAttente} tone="orange" />
        <Stat label={`${s.settings.certificatLabel}s à surveiller`} value={kpi.certsAlerte} tone="rouge" />
        <Stat label="Recettes encaissées" value={fmtEuro(kpi.recette)} tone="vert" />
        <Stat label="Impayés" value={fmtEuro(kpi.impayes)} tone="rouge" />
      </div>

      <div className="card">
        <div className="card-head">
          <h3>Alertes ({alertes.length})</h3>
        </div>
        {alertes.length === 0 ? (
          <Empty icon="✅">Aucune alerte, tout est à jour !</Empty>
        ) : (
          <ul className="alert-list">
            {alertes.slice(0, 12).map((a, i) => (
              <li key={i} className={a.tone} onClick={() => go(a.page)}>
                <span className="alert-icon">{a.icon}</span> {a.texte}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="card">
        <div className="card-head">
          <h3>Dernières actualités</h3>
          <button className="btn btn-ghost" onClick={() => go('news')}>Tout voir</button>
        </div>
        {s.news.slice(0, 3).map((n) => (
          <div key={n.id} className="news-item">
            <div className="news-title">
              {n.pinned && <Badge tone="bleu">Épinglé</Badge>} {n.titre}
            </div>
            <p className="muted">{n.contenu}</p>
            <div className="muted small">{n.auteur} — {fmtDate(n.date)}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
