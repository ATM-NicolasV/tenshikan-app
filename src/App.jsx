import { useEffect, useState } from 'react'
import { StoreProvider, useStore } from './store'
import Dashboard from './pages/Dashboard'
import Adherents from './pages/Adherents'
import Licences from './pages/Licences'
import Paiements from './pages/Paiements'
import Certificats from './pages/Certificats'
import Inscription from './pages/Inscription'
import Chat from './pages/Chat'
import News from './pages/News'
import Notifications from './pages/Notifications'

const NAV = [
  { id: 'dashboard', label: 'Tableau de bord', icon: '🏠' },
  { id: 'adherents', label: 'Adhérents', icon: '👥' },
  { id: 'licences', label: 'Licences', icon: '🪪' },
  { id: 'paiements', label: 'Paiements', icon: '💳' },
  { id: 'certificats', label: 'Certificats', icon: '🩺' },
  { id: 'inscription', label: 'Inscriptions', icon: '📝' },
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
}

const currentHash = () => (location.hash.replace('#/', '') || 'dashboard')

function Shell() {
  const s = useStore()
  const [page, setPage] = useState(currentHash)
  const [menuOpen, setMenuOpen] = useState(false)
  const [online, setOnline] = useState(navigator.onLine)
  const [installEvt, setInstallEvt] = useState(null)

  useEffect(() => {
    const onHash = () => { setPage(currentHash()); setMenuOpen(false) }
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
  }, [])

  const go = (id) => { location.hash = `#/${id}` }
  const Page = PAGES[page] || Dashboard
  const unread = s.notifications.filter((n) => !n.lu).length

  return (
    <div className="app">
      {!online && <div className="offline-bar">📴 Hors ligne — les données locales restent accessibles.</div>}

      <header className="topbar">
        <button className="icon-btn burger" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">☰</button>
        <div className="brand" onClick={() => go('dashboard')}>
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
        </div>
      </header>

      <div className="layout">
        <nav className={`sidebar ${menuOpen ? 'open' : ''}`}>
          {NAV.map((n) => (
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
            <button className="btn btn-ghost small" onClick={() => { if (confirm('Réinitialiser toutes les données de démo ?')) s.resetDemo() }}>
              ♻️ Réinitialiser les données
            </button>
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

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  )
}
