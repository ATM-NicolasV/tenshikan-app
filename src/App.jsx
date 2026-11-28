import { Component, useEffect, useState } from 'react'
import { StoreProvider, useStore } from './store'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Adherents from './pages/Adherents'
import Licences from './pages/Licences'
import Paiements from './pages/Paiements'
import Certificats from './pages/Certificats'
import Inscription from './pages/Inscription'
import Chat from './pages/Chat'
import News from './pages/News'
import Notifications from './pages/Notifications'
import Portal from './pages/Portal'
import Users from './pages/Users'
import Modeles from './pages/Modeles'

const ADMIN_NAV = [
  { id: 'dashboard', label: 'Tableau de bord', icon: '🏠' },
  { id: 'adherents', label: 'Adhérents', icon: '👥' },
  { id: 'licences', label: 'Licences', icon: '🪪' },
  { id: 'paiements', label: 'Paiements', icon: '💳' },
  { id: 'certificats', label: 'Certificats', icon: '🩺' },
  { id: 'inscription', label: 'Inscriptions', icon: '📝' },
  { id: 'news', label: 'Actualités', icon: '📰' },
  { id: 'chat', label: 'Chat', icon: '💬' },
  { id: 'notifications', label: 'Notifications', icon: '🔔' },
  { id: 'utilisateurs', label: 'Utilisateurs', icon: '🔐' },
  { id: 'modeles', label: 'Modèles', icon: '⚙️' },
]

const MEMBER_NAV = [
  { id: 'portal', label: 'Mon espace', icon: '🙋' },
  { id: 'news', label: 'Actualités', icon: '📰' },
  { id: 'chat', label: 'Chat', icon: '💬' },
  { id: 'notifications', label: 'Notifications', icon: '🔔' },
]

const PAGES = {
  dashboard: Dashboard,
  adherents: Adherents,
  licences: Licences,
  paiements: Paiements,
  certificats: Certificats,
  inscription: Inscription,
  news: News,
  chat: Chat,
  notifications: Notifications,
  portal: Portal,
  utilisateurs: Users,
  modeles: Modeles,
}

const currentHash = () => (location.hash.replace('#/', '') || '')

function Shell() {
  const s = useStore()
  const nav = s.isAdmin ? ADMIN_NAV : MEMBER_NAV
  const [page, setPage] = useState(() => {
    const h = currentHash()
    return nav.some((n) => n.id === h) ? h : nav[0].id
  })
  const [menuOpen, setMenuOpen] = useState(false)
  const [online, setOnline] = useState(navigator.onLine)
  const [installEvt, setInstallEvt] = useState(null)

  useEffect(() => {
    const onHash = () => {
      const h = currentHash()
      setPage(nav.some((n) => n.id === h) ? h : nav[0].id)
      setMenuOpen(false)
    }
    const onOnline = () => setOnline(true)
    const onOffline = () => setOnline(false)
    const onInstall = (e) => { e.preventDefault(); setInstallEvt(e) }
    window.addEventListener('hashchange', onHash)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    window.addEventListener('beforeinstallprompt', onInstall)
    return () => {
      window.removeEventListener('hashchange', onHash)
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
      window.removeEventListener('beforeinstallprompt', onInstall)
    }
  }, [nav])

  const go = (id) => { location.hash = `#/${id}` }
  const Page = PAGES[page] || (s.isAdmin ? Dashboard : Portal)
  const unread = s.notifications
    .filter((n) => s.isAdmin || !n.memberId || n.memberId === s.myMemberId)
    .filter((n) => !n.lu).length

  return (
    <div className="app">
      {!online && <div className="offline-bar">📴 Hors ligne — les données locales restent accessibles.</div>}

      <header className="topbar">
        <button className="icon-btn burger" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">☰</button>
        <div className="brand" onClick={() => go(nav[0].id)}>
          <span className="brand-badge">CM</span>
          <span>{s.settings.clubName}</span>
        </div>
        <div className="topbar-right">
          {installEvt && (
            <button
              className="btn btn-ghost small"
              onClick={async () => { installEvt.prompt(); setInstallEvt(null) }}
            >📲 Installer</button>
          )}
          <button className="icon-btn" onClick={() => go('notifications')} aria-label="Notifications">
            🔔{unread > 0 && <span className="dot">{unread}</span>}
          </button>
          <div className="user-chip" title={`Connecté : ${s.displayName} (${s.isAdmin ? 'Bureau' : 'Adhérent'})`}>
            <span className="user-avatar">{s.isAdmin ? '🛡️' : '🙋'}</span>
            <span className="user-name">{s.displayName}</span>
            <button className="btn btn-ghost small" onClick={() => { s.logout(); location.hash = '' }}>Quitter</button>
          </div>
        </div>
      </header>

      <div className="layout">
        <nav className={`sidebar ${menuOpen ? 'open' : ''}`}>
          {nav.map((n) => (
            <button
              key={n.id}
              className={`nav-item ${page === n.id ? 'active' : ''}`}
              onClick={() => go(n.id)}
            >
              <span className="nav-icon">{n.icon}</span>
              {n.label}
              {n.id === 'notifications' && unread > 0 && <span className="nav-count">{unread}</span>}
            </button>
          ))}
          <div className="sidebar-foot">
            {s.isAdmin && (
              <button className="btn btn-ghost small" onClick={() => { if (confirm('Réinitialiser toutes les données de démo ?')) s.resetDemo() }}>
                ♻️ Réinitialiser les données
              </button>
            )}
          </div>
        </nav>

        {menuOpen && <div className="scrim" onClick={() => setMenuOpen(false)} />}

        <main className="content">
          <Page go={go} />
        </main>
      </div>
    </div>
  )
}

class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { erreur: null }
  }
  static getDerivedStateFromError(erreur) {
    return { erreur }
  }
  render() {
    if (this.state.erreur) {
      return (
        <div className="login-wrap">
          <div className="login-card" style={{ textAlign: 'center' }}>
            <h1>⚠️ Une erreur est survenue</h1>
            <p className="muted small">{String(this.state.erreur?.message || this.state.erreur)}</p>
            <div className="demo-row" style={{ justifyContent: 'center' }}>
              <button className="btn" onClick={() => window.location.reload()}>🔄 Recharger</button>
              <button
                className="btn btn-ghost danger"
                onClick={() => {
                  localStorage.removeItem('club-manager-state-v2')
                  localStorage.removeItem('club-manager-state-v1')
                  window.location.reload()
                }}
              >♻️ Réinitialiser les données locales</button>
            </div>
            <p className="muted small">La réinitialisation restaure les données de démonstration (vos données locales seront perdues).</p>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <Gate />
      </StoreProvider>
    </ErrorBoundary>
  )
}

function Gate() {
  const s = useStore()
  if (!s.currentUser) return <Login />
  return <Shell />
}
