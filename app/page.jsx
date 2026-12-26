'use client'
import { useEffect, useRef, useState } from 'react'
export default function Page() {
  const [en, setEn] = useState(false)
  const [light, setLight] = useState(false)
  const privacy = useRef(null)
  const rules = useRef(null)
  useEffect(() => {
    setEn(localStorage.lang === 'en')
    setLight(localStorage.theme === 'light')
    document.documentElement.classList.toggle('light', localStorage.theme === 'light')
    import('./client.js')
  }, [])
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
          <button onClick={() => rules.current.showModal()}>{en ? 'Rules' : 'Правила'}</button>
          <button onClick={() => privacy.current.showModal()}>
            {en ? 'Privacy' : 'Приватність'}
          </button>
          <button aria-label={en ? 'Theme' : 'Тема'} onClick={theme}>
            {light ? '☾' : '☀'}
          </button>
          <button
            onClick={() => {
              window.saveForm?.()
              localStorage.lang = en ? 'uk' : 'en'
              location.reload()
            }}
          >
            {en ? 'UA' : 'EN'}
          </button>
        </nav>
      </header>
      <div id="notice" role="status"></div>
      <dialog ref={rules}></dialog>
      <dialog ref={privacy} aria-labelledby="privacy-title">
        <div className="row">
          <h2 id="privacy-title">{en ? 'Privacy' : 'Приватність'}</h2>
          <button onClick={() => privacy.current.close()}>✕</button>
        </div>
        <div className="rules" tabIndex={0}>
          {en ? (
            <>
              <p>
                No account, advertising or analytics. Choose a nickname. Anyone with the invite link
                can join an open room and see player names and avatars.
              </p>
              <p>
                Your browser stores your nickname, avatar, preferences, room markers and a random
                seat key. Clearing site data removes them and can prevent reconnection.
              </p>
              <p>
                The server holds game state and seat keys in memory. Rooms expire after 30 minutes
                without player activity or on restart. Connection addresses are used temporarily for
                rate limiting. Hosting providers may keep technical logs.
              </p>
            </>
          ) : (
            <>
              <p>
                Гра без акаунтів, реклами й аналітики. Використовуйте псевдонім. За посиланням до
                відкритої кімнати може приєднатися будь-хто й побачити імена та іконки гравців.
              </p>
              <p>
                Браузер зберігає ім’я, іконку, налаштування, позначки кімнат і випадковий ключ
                місця. Очищення даних сайту видалить їх і може завадити поверненню в гру.
              </p>
              <p>
                Сервер тримає стан гри й ключі в пам’яті. Кімнати зникають через 30 хвилин без дій
                гравців або після перезапуску. Адреси підключень тимчасово використовуються для
                обмеження запитів. Хостинг може вести технічні журнали.
              </p>
            </>
          )}
        </div>
      </dialog>
      <main id="app"></main>
    </>
  )
}
