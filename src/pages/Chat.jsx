import { useEffect, useState } from 'react'
import StoreLayout from '../components/StoreLayout.jsx'
import { chatThreads } from '../data/localData.js'

function buildThreadList(bootstrap) {
  if (!bootstrap) return chatThreads
  if (chatThreads.some((thread) => thread.id === bootstrap.id)) return chatThreads
  return [bootstrap, ...chatThreads]
}

function Chat({ isAuthenticated, onNavigate, initialThreadId = null, threadBootstrap = null }) {
  const defaultThreadId = initialThreadId ?? threadBootstrap?.id ?? chatThreads[0]?.id
  const [activeThreadId, setActiveThreadId] = useState(defaultThreadId)
  const [draft, setDraft] = useState('')
  const [threads, setThreads] = useState(() => buildThreadList(threadBootstrap))

  useEffect(() => {
    setThreads(buildThreadList(threadBootstrap))
    if (initialThreadId) {
      setActiveThreadId(initialThreadId)
    }
  }, [initialThreadId, threadBootstrap])

  const activeThread = threads.find((thread) => thread.id === activeThreadId) ?? threads[0]

  function sendMessage(event) {
    event.preventDefault()
    const text = draft.trim()
    if (!text || !activeThread) return

    const newMessage = {
      id: `local-${Date.now()}`,
      sender: 'me',
      text,
      time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    }

    setThreads((current) =>
      current.map((thread) =>
        thread.id === activeThread.id
          ? {
              ...thread,
              messages: [...thread.messages, newMessage],
              preview: text,
              time: newMessage.time,
              unread: 0,
            }
          : thread,
      ),
    )
    setDraft('')
  }

  return (
    <StoreLayout isAuthenticated={isAuthenticated} onNavigate={onNavigate} showPromo={false}>
      <div className="chat-page">
        <aside className="chat-sidebar">
          <h1>Obrolan</h1>
          <ul>
            {threads.map((thread) => (
              <li key={thread.id}>
                <button
                  type="button"
                  className={thread.id === activeThread?.id ? 'active' : ''}
                  onClick={() => setActiveThreadId(thread.id)}
                >
                  {thread.avatar ? (
                    <img className="chat-sidebar__avatar-img" src={thread.avatar} alt="" />
                  ) : (
                    <span className="chat-sidebar__avatar" aria-hidden="true">
                      {thread.name.slice(0, 1)}
                    </span>
                  )}
                  <span className="chat-sidebar__meta">
                    <strong>
                      {thread.name}
                      {thread.unread > 0 && <span className="chat-unread">{thread.unread}</span>}
                    </strong>
                    <span>{thread.preview}</span>
                    <small>{thread.time}</small>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <section className="chat-panel">
          {activeThread ? (
            <>
              <header className="chat-panel__header">
                {activeThread.avatar && (
                  <img className="chat-panel__avatar" src={activeThread.avatar} alt="" />
                )}
                <div>
                  <h2>{activeThread.name}</h2>
                  {activeThread.location && (
                    <p className="chat-panel__location">{activeThread.location}</p>
                  )}
                  <span className={activeThread.online ? 'chat-online' : 'chat-offline'}>
                    {activeThread.online ? '● Online' : 'Offline'}
                  </span>
                </div>
              </header>

              <div className="chat-messages">
                {activeThread.messages.map((message) => (
                  <div
                    key={message.id}
                    className={`chat-bubble chat-bubble--${message.sender === 'me' ? 'me' : 'them'}`}
                  >
                    <p>{message.text}</p>
                    <time>{message.time}</time>
                  </div>
                ))}
              </div>

              <form className="chat-compose" onSubmit={sendMessage}>
                <input
                  type="text"
                  placeholder="Ketik pesan..."
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                />
                <button type="submit">KIRIM</button>
              </form>
            </>
          ) : (
            <p className="store-message">Pilih percakapan untuk mulai mengobrol.</p>
          )}
        </section>
      </div>
    </StoreLayout>
  )
}

export default Chat
