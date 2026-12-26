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
          <button
            onClick={() => {
              window.showRules?.()
              rules.current.showModal()
            }}
          >
            {en ? 'Rules' : 'Правила'}
          </button>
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
                No sign-up, ads or tracking. Pick a nickname and share the link only with friends.
                Anyone who joins can see your name and avatar.
              </p>
              <p>
                Your browser remembers your choices and your seat so you can come back. Clearing
                site data can make you lose your seat.
              </p>
              <p>
                We delete the game 5 minutes after everyone leaves. A restart also clears it. We
                briefly use your IP address to prevent spam. Our hosting provider may keep
                connection records.
              </p>
            </>
          ) : (
            <>
              <p>
                Грайте без реєстрації, реклами й відстеження. Оберіть псевдонім і надсилайте
                посилання лише друзям. Усі за столом бачать ваше ім’я та іконку.
              </p>
              <p>
                Браузер пам’ятає ваш вибір і місце за столом. Якщо очистити дані сайту, можна
                втратити місце.
              </p>
              <p>
                Через 5 хвилин після виходу всіх гравців ми видаляємо кімнату й партію. Після
                перезапуску гри вони теж зникають.
              </p>
              <p>
                Щоб захистити гру від спаму, ми ненадовго запам’ятовуємо вашу IP-адресу. Сервіс, де
                працює гра, може зберігати записи про підключення.
              </p>
            </>
          )}
        </div>
      </dialog>
      <main id="app"></main>
    </>
  )
}
