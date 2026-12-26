export function Choices({
  items,
  value,
  onChange,
  locked = false,
  className = 'modes',
  disabled = () => false,
}) {
  return (
    <div className={className}>
      {items.map(([key, label]) => (
        <button
          type="button"
          key={key}
          aria-pressed={key === value}
          disabled={locked || disabled(key)}
          onClick={() => onChange(key)}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
function Toggle({ label, on, locked, change }) {
  return (
    <button
      className="toggle"
      type="button"
      role="switch"
      aria-checked={on}
      disabled={locked}
      onClick={change}
    >
      {label}
      <span />
    </button>
  )
}
export function Settings({ state, change, locked, locale, openRules }) {
  const { titles, descriptions, t, en } = locale
  const { mode = 'durak', warHand = 3, players = [] } = state
  const size = state.size === 36 && players.length > 6 ? 52 : state.size || 0
  return (
    <div id="settings">
      <Choices
        items={Object.entries(titles)}
        value={mode}
        onChange={(v) => change('mode', v)}
        locked={locked}
      />
      {mode !== 'durak' && (
        <>
          <p className="goal">{descriptions[mode][0]}</p>
          <button type="button" className="learn" onClick={() => openRules(mode)}>
            {t('Правила')} · {titles[mode]}
          </button>
        </>
      )}
      {mode === 'war' && (
        <>
          <Choices
            className="modes war-settings"
            items={[
              [3, en ? '3 cards' : '3 карти'],
              [5, en ? '5 cards' : '5 карт'],
              [0, en ? 'Classic' : 'Класичний'],
            ]}
            value={warHand}
            onChange={(v) => change('warHand', v)}
            locked={locked}
          />
          <small>
            {warHand
              ? en
                ? 'Choose together · 15 seconds · Simultaneous reveal'
                : 'Вибір одночасно · 15 секунд · Спільне відкриття'
              : en
                ? 'Flip your top card in turn'
                : 'По черзі відкривайте верхню карту'}
          </small>
        </>
      )}
      {mode === 'durak' && (
        <>
          <div>{t('Колода')}</div>
          <Choices
            className="choices"
            items={[0, 36, 52, 102].map((n) => [n, n || t('Авто')])}
            value={size}
            locked={locked}
            disabled={(n) => n === 36 && players.length > 6}
            onChange={(v) => change('size', v)}
          />
          <small>
            {size === 102
              ? t('4 тузи · 2 джокери')
              : size
                ? size + ' ' + t('карт')
                : en
                  ? '36 cards for 2–4 players, 52 for 5–8'
                  : '36 карт для 2–4 гравців, 52 для 5–8'}
          </small>
          <Toggle
            label={en ? 'Play with trumps' : 'Грати з козирем'}
            on={!state.noTrump}
            locked={locked}
            change={() => change('noTrump', !state.noTrump)}
          />
          <Toggle
            label={en ? 'Allow transfers' : 'Дозволити переведення'}
            on={!!state.transfer}
            locked={locked}
            change={() => change('transfer', !state.transfer)}
          />
          <small>
            {en ? 'Throw-ins are always allowed in turn.' : 'Підкидати можна завжди у свою чергу.'}
          </small>
        </>
      )}
    </div>
  )
}
export function Rules({ locale, mode, select }) {
  const { titles, descriptions, en } = locale
  return (
    <>
      <Choices items={Object.entries(titles)} value={mode} onChange={select} />
      {descriptions[mode].map((p) => (
        <p key={p}>{p}</p>
      ))}
      {mode !== 'durak' && (
        <p>
          {mode === 'war'
            ? en
              ? 'Classic turns last 30 seconds.'
              : 'У класичному режимі на хід є 30 секунд.'
            : en
              ? 'After 30 seconds the game moves for you.'
              : 'Через 30 секунд гра зробить хід за вас.'}
        </p>
      )}
    </>
  )
}
