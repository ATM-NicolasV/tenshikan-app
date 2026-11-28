import { useEffect, useRef, useState } from 'react'
import { useStore } from '../store'
import { fmtTime } from '../utils'

export default function Chat() {
  const s = useStore()
  const [channelId, setChannelId] = useState(s.channels[0]?.id || 'general')
  const [text, setText] = useState('')
  const bottomRef = useRef(null)
  const messages = s.messages[channelId] || []

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length, channelId])

  const send = (e) => {
    e.preventDefault()
    if (!text.trim()) return
    s.sendMessage(channelId, text.trim())
    setText('')
  }

  return (
    <div className="page chat-page">
      <h2>💬 Chat du club</h2>

      <div className="chip-row">
        {s.channels.filter((c) => s.isAdmin || c.id !== 'bureau').map((c) => (
          <button key={c.id} className={`chip ${channelId === c.id ? 'active' : ''}`} onClick={() => setChannelId(c.id)}>
            # {c.nom}
          </button>
        ))}
      </div>

      <div className="chat-box card">
        <div className="chat-messages">
          {messages.length === 0 && (
            <p className="muted center">Aucun message. Lancez la discussion !</p>
          )}
          {messages.map((m) => {
            const mine = m.auteur === s.me
            return (
              <div key={m.id} className={`msg ${mine ? 'mine' : ''}`}>
                {!mine && <div className="msg-author">{m.auteur}</div>}
                <div className="bubble">{m.texte}</div>
                <div className="msg-time">{fmtTime(m.ts)}</div>
              </div>
            )
          })}
          <div ref={bottomRef} />
        </div>
        <form className="chat-input" onSubmit={send}>
          <input
            placeholder={`Message dans #${s.channels.find((c) => c.id === channelId)?.nom || 'Général'}…`}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button className="btn" disabled={!text.trim()}>Envoyer</button>
        </form>
      </div>
      <p className="muted small">Les messages sont stockés sur l’appareil (mode démo local). Branché sur Supabase/Firebase, ce salon devient temps réel multi-utilisateurs.</p>
    </div>
  )
}
