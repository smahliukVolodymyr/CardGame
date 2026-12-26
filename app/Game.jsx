'use client'
import { useState, useEffect, useRef } from 'react'
import { flushSync } from 'react-dom'
import { catalog } from './catalog'
import { Welcome, Lobby } from './Lobby'
import { Rules } from './Settings'
import { Privacy } from './Privacy'
function Modal({ dialog, title, children }) {
  return (
    <dialog ref={dialog} aria-label={title}>
      <div className="row">
        <h2>{title}</h2>
        <button onClick={() => dialog.current.close()}>✕</button>
      </div>
      <div className="rules" tabIndex={0}>
        {children}
      </div>
    </dialog>
  )
}
export default function Game({ children }) {
  const app = useRef(null),
    notice = useRef(null),
    rules = useRef(null),
    privacy = useRef(null),
    session = useRef(null)
  const [initial, setInitial] = useState(null),
    [room, setRoom] = useState(null),
    [draft, setDraft] = useState({}),
    [light, setLight] = useState(false),
    [mode, setMode] = useState('durak')
  useEffect(() => {
    let cancelled = false
    import('./session').then(({ openSession }) => {
      if (cancelled) return
      const locale = catalog(localStorage.lang === 'en')
      document.documentElement.lang = locale.en ? 'en' : 'uk'
      if (locale.en) document.title = 'Kozyr — Play card games online with friends'
      const bright = localStorage.theme === 'light'
      document.documentElement.classList.toggle('light', bright)
      setLight(bright)
      try {
        const settings = JSON.parse(sessionStorage.preferences || '{}')
        if (Object.hasOwn(locale.titles, settings.mode ?? 'durak')) setDraft(settings)
      } catch {
        sessionStorage.removeItem('preferences')
      }
      session.current = openSession({
        app: app.current,
        notice: notice.current,
        locale,
        onState: (data) => flushSync(() => setRoom(data)),
      })
      setInitial({
        locale,
        invite: !!location.hash,
        icon: Number(localStorage.icon) || 0,
        name: localStorage.nick || '',
      })
    })
    return () => {
      cancelled = true
      session.current?.close()
    }
  }, [])
  const locale = initial?.locale ?? catalog(false)
  const { en, t } = locale
  function change(key, value) {
    const settings = { ...draft, [key]: value }
    sessionStorage.preferences = JSON.stringify(settings)
    setDraft(settings)
  }
  function openRules(next) {
    setMode(next || room?.mode || draft.mode || 'durak')
    rules.current.showModal()
    rules.current.querySelector('.rules').scrollTop = 0
  }
  function send(...args) {
    session.current?.send(...args)
  }
  function theme() {
    localStorage.theme = light ? 'dark' : 'light'
    document.documentElement.classList.toggle('light', !light)
    setLight(!light)
  }
  return (
    <>
      <header>
        <a href="/">
          <strong>♠ {en ? 'KOZYR' : 'КОЗИР'}</strong>
        </a>
        <nav>
          <button onClick={() => openRules()}>{t('Правила')}</button>
          <button onClick={() => privacy.current.showModal()}>
            {en ? 'Privacy' : 'Приватність'}
          </button>
          <button aria-label={t('Тема')} onClick={theme}>
            {light ? '☾' : '☀'}
          </button>
          <button
            onClick={() => {
              localStorage.lang = en ? 'uk' : 'en'
              location.reload()
            }}
          >
            {en ? 'UA' : 'EN'}
          </button>
        </nav>
      </header>
      <div id="notice" ref={notice} role="status" />
      <Modal dialog={rules} title={t('Правила')}>
        <Rules mode={mode} select={setMode} locale={locale} />
      </Modal>
      <Modal dialog={privacy} title={en ? 'Privacy' : 'Приватність'}>
        <Privacy en={en} />
      </Modal>
      {room?.phase !== 'play' && (
        <main>
          {!initial ? (
            children
          ) : room?.phase === 'closed' ? (
            <a href="/">{en ? 'New game' : 'Нова гра'}</a>
          ) : room ? (
            <Lobby
              {...{
                room,
                send,
                locale,
                openRules,
                notify: (message) => {
                  notice.current.textContent = message
                },
              }}
            />
          ) : (
            <Welcome {...{ locale, send, draft, change, openRules, initial }} />
          )}
        </main>
      )}
      <main id="app" hidden={room?.phase !== 'play'} ref={app} />
    </>
  )
}
