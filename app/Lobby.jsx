import { useState } from 'react'
import { icons } from './catalog'
import { Settings } from './Settings'
export function Welcome({ locale, send, draft, change, openRules, initial }) {
  const { en, t } = locale
  const [icon, choose] = useState(initial.icon)
  return (
    <section className="panel welcome">
      <h1>
        {initial.invite ? t('Вас запросили') : en ? 'Online card games' : 'Карткові ігри онлайн'}
      </h1>
      <p>
        {en
          ? 'Choose a game for 2–8 players. Invite friends or add bots.'
          : 'Оберіть гру для 2–8 гравців. Запросіть друзів або додайте ботів.'}
      </p>
      <p>{t('Оберіть іконку')}</p>
      <div className="avatars">
        {icons.map((v, i) => (
          <button
            key={v}
            className={'avatar ' + (icon === i ? 'active' : '')}
            aria-pressed={icon === i}
            onClick={() => {
              localStorage.icon = i
              choose(i)
            }}
          >
            {v}
          </button>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          localStorage.nick = e.currentTarget.elements.nick.value.trim()
          initial.invite ? send('join') : send('create', draft)
        }}
      >
        <input
          name="nick"
          maxLength={18}
          defaultValue={initial.name}
          onChange={(e) => {
            localStorage.nick = e.target.value
          }}
          placeholder={t('Ваше ім’я')}
          aria-label={t('Ваше ім’я')}
        />
        {!initial.invite && (
          <Settings state={draft} change={change} locale={locale} openRules={openRules} />
        )}
        <button className="gold">
          {initial.invite ? t('Приєднатися') : t('Створити кімнату')}
        </button>
      </form>
      <p>{t('Без реєстрації · Вхід за посиланням')}</p>
    </section>
  )
}
export function Lobby({ room, locale, send, openRules, notify }) {
  const { en, t } = locale
  const host = room.me === 0,
    lobby = room.phase === 'lobby'
  const name = (i) =>
    i === room.me ? t('Ви') : room.players[i].name.replace(/^Бот (?=\d+$)/, t('Бот') + ' ')
  async function invite() {
    try {
      await navigator.clipboard.writeText(location.href)
      notify(t('Посилання скопійовано'))
    } catch {
      prompt(t('Посилання'), location.href)
    }
  }
  const seats = room.players.map((p, i) => (
    <span data-seat={i} className="seat" key={i}>
      <small>№{i + 1}</small>
      {p.bot ? '🤖' : icons[p.icon]}
      <span className="nick">{name(i)}</span>
      {lobby ? (
        i === 0 ? (
          '♛'
        ) : host && p.bot ? (
          <button
            className="remove"
            aria-label={(en ? 'Remove ' : 'Видалити ') + name(i)}
            onClick={() => send('remove', i)}
          >
            ×
          </button>
        ) : null
      ) : room.mode === 'memory' ? (
        '★ ' + room.board.scores[i]
      ) : (
        <span className="count">{p.count}</span>
      )}
    </span>
  ))
  if (!lobby) {
    const result =
      room.mode === 'durak'
        ? room.result === 'Нічия'
          ? t('Нічия')
          : t('Програв') + ' ' + room.result.slice(8)
        : room.winner == null
          ? t('Нічия')
          : (en ? 'Winner · ' : 'Перемога · ') + name(room.winner)
    return (
      <>
        <h1>{result}</h1>
        {seats}
        <p>
          {host ? (
            <>
              <button onClick={() => send('reset')}>{t('До кімнати')}</button>
              <button className="gold" onClick={() => send('start')}>
                {t('Реванш')}
              </button>
            </>
          ) : (
            t('Очікуємо на реванш')
          )}
        </p>
      </>
    )
  }
  return (
    <section className="panel">
      <strong>
        {t('КІМНАТА')} · {room.players.length}/8
      </strong>
      <h2>{t('Хто за столом?')}</h2>
      {seats}
      <p>
        <button onClick={invite}>{t('Копіювати посилання')}</button>
        {host && room.players.length < 8 && (
          <button onClick={() => send('bot')}>{t('+ Бот')}</button>
        )}
      </p>
      <Settings state={room} change={send} locked={!host} locale={locale} openRules={openRules} />
      {host ? (
        <button className="gold" disabled={room.players.length < 2} onClick={() => send('start')}>
          {t('Почати гру')}
        </button>
      ) : (
        t('Чекаємо на початок гри')
      )}
    </section>
  )
}
