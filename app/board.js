import { icons } from './catalog'
import { bindGestures } from './gestures'
import { animateCard, rackScroll, animated } from './motion'
import { variantBoard } from './variants'
export function createBoard(app, { en, t, titles }, { send, blocked, signal }) {
  let g
  const listen = (target, type, handler) => target.addEventListener(type, handler, { signal })
  const flight = (...args) => animateCard(card, ...args)
  const gestures = bindGestures({
    flight,
    app,
    current: () => g,
    blocked,
    send,
    selectEight,
    listen,
  })
  const { resetDrag } = gestures
  const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  const label = (c) =>
    parseInt(c) === 15
      ? 'Jk' + c.at(-1)
      : ({ 11: 'J', 12: 'Q', 13: 'K', 14: 'A' }[parseInt(c)] || parseInt(c)) + c.at(-1)
  function card(c, hand = false) {
    const tag = hand ? 'button' : 'span'
    return `<${tag} data-id="${c}" class="card ${'♥♦☆'.includes(c.at(-1)) ? 'red' : ''}" ${hand ? (g.moves.includes(c) ? `data-action="${c}"` : 'disabled') : ''}>${label(c)}${hand && (c.endsWith(g.trump) || (g.trump && parseInt(c) === 15 && c.endsWith('☆') === '♥♦'.includes(g.trump))) ? '<b title=' + t('Козир') + '>♛</b>' : ''}<i>${c.at(-1)}</i></${tag}>`
  }
  let eight
  function selectEight(c) {
    eight = c
    const scroll = app.querySelector('.rack').scrollLeft
    render()
    app.querySelector('.rack').scrollLeft = scroll
  }
  function field(table) {
    const across =
      table.length > 3 && innerWidth < 700 && innerHeight > 480 ? 3 : Math.max(1, table.length)
    return table.length
      ? `<div class=field style="--across:${across};--rows:${Math.ceil(table.length / across)}">${table.map((pair) => '<div class=pair>' + pair.map((c) => card(c)).join('') + '</div>').join('')}</div>`
      : `<p>${t('Перший хід раунду')}</p>`
  }
  const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
  function countdown() {
    const clock = document.querySelector('.clock')
    if (!clock || !g?.endsAt) return
    const seconds = Math.max(0, Math.ceil((g.endsAt - performance.now()) / 1000))
    clock.textContent = '0:' + String(seconds).padStart(2, '0')
    clock.classList.toggle('urgent', seconds <= 5)
  }
  async function variantUpdate(data) {
    const prev = g
    const playing = prev?.phase === 'play' && data.mode === prev.mode
    const war = playing && data.mode === 'war' && data.warHand
    // A peer can lock in a choice while this player is still dragging.
    if (war && gestures.drag && !data.board.reveal && !prev.board.reveal && data.moves.length) {
      g = data
      for (const i of data.board.ready) {
        const slot = app.querySelector('[data-slot="' + i + '"] .war-slot')
        if (slot) {
          slot.className = 'war-slot back'
          slot.textContent = '♠'
        }
      }
      return
    }
    const scroll = app.querySelector('.rack')?.scrollLeft || 0
    const collect = war && prev.board.reveal && !data.board.reveal && data.board.previous != null
    const ownWin = collect && data.board.previous === data.me
    const sources = [...app.querySelectorAll('.arena .showcard .card')].map((el) => ({
      c: el.dataset.id,
      rect: el.getBoundingClientRect(),
    }))
    const played = gestures.dropped?.ghost?.getBoundingClientRect()
    const sourceCard = gestures.dropped?.source.querySelector('.card')?.dataset.id
    const memoryIndex = gestures.dropped?.source.dataset.memory
    resetDrag()
    eight = null
    g = data
    render()
    if (!playing) return
    const rack = app.querySelector('.rack')
    if (rack) rack.scrollLeft = ownWin ? rack.scrollWidth : scroll
    if (!animated()) return
    if (collect) {
      const target = app.querySelector('[data-seat="' + data.board.previous + '"]')
      sources.forEach(({ c, rect }, i) => {
        const cardNode = ownWin && rack?.querySelector('[data-id="' + c + '"]')
        flight({ getBoundingClientRect: () => rect }, cardNode || target, c, i * 85)
      })
    } else if (played) {
      const dest = war
        ? app.querySelector(
            '[data-slot="' + data.me + '"] .war-slot, [data-slot="' + data.me + '"] .card',
          )
        : memoryIndex != null
          ? app.querySelector('[data-memory="' + memoryIndex + '"] .card')
          : app.querySelector('.arena .card')
      if (dest) flight({ getBoundingClientRect: () => played }, dest, dest.dataset.id || sourceCard)
    }
  }

  async function update(data) {
    if (data.mode !== 'durak') {
      return variantUpdate(data)
    }
    const prev = g
    if (gestures.drag) resetDrag()
    const show =
      prev?.phase === 'play' &&
      !document.hidden &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    const q = (s) => app.querySelector(s)
    const oldHand = q('.hand'),
      left = oldHand?.scrollLeft || 0
    if (show) {
      const table = data.battle?.table || data.table
      const added = table.flat().filter((c) => !prev.table.flat().includes(c))
      if (added.length) {
        q('.table').innerHTML = field(table)
        const flights = added.map((c) => {
          const source = q('.hand [data-id="' + c + '"]')
          if (source) source.style.visibility = 'hidden'
          return flight(
            (gestures.dropped?.source === source ? gestures.dropped?.ghost : null) ||
              source ||
              q('[data-seat="' + prev.turn + '"]'),
            q('.table [data-id="' + c + '"]'),
            c,
          )
        })
        resetDrag()
        await Promise.all(flights)
      }
      if (data.battle) {
        await pause(480)
        const target =
          data.battle.taker === null
            ? q('.discard')
            : data.battle.taker === prev.me
              ? oldHand
              : q('[data-seat="' + data.battle.taker + '"]')
        await Promise.all(
          [...app.querySelectorAll('.table .card')].map((el, i) => {
            el.style.visibility = 'hidden'
            return flight(el, target, el.dataset.id, i * 14)
          }),
        )
      }
    }
    resetDrag()
    g = data
    render()
    if (data.phase !== 'play') return
    q('.hand').scrollLeft = left
    if (
      prev?.phase !== 'play' &&
      prev &&
      !document.hidden &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      q('.hand')
        .querySelectorAll('.card')
        .forEach((el, i) => flight(q('.stock'), el, el.dataset.id, i * 70))
    }
    if (!show || !data.battle) return
    const hand = data.players[data.me].hand
    const drawn = hand.filter(
      (c) => !prev.players[prev.me].hand.includes(c) && !data.battle.table.flat().includes(c),
    )
    drawn.forEach((c, i) => flight(q('.stock'), q('.hand [data-id="' + c + '"]'), c, i * 65))
    data.players.forEach((p, i) => {
      if (i !== data.me)
        for (let k = 0; k < p.draw; k++)
          flight(q('.stock'), q('[data-seat="' + i + '"]'), null, k * 55)
    })
  }

  function render() {
    if (signal.aborted) return
    if (g.phase !== 'play') {
      app.replaceChildren()
      document.body.classList.remove('playing', 'variant')
      return
    }
    document.body.classList.toggle('variant', g.phase === 'play' && g.mode !== 'durak')
    document.body.classList.toggle('playing', g.phase === 'play')
    const { me, players, turn, phase, moves } = g,
      n = players.length
    const name = (i) =>
      i === me
        ? t('Ви')
        : esc(
            players[i].name
              .replace(/^Бот (?=\d+$)/, t('Бот') + ' ')
              .replace(/^Гравець (?=\d+$)/, t('Гравець') + ' '),
          )
    const seats = players
      .map(
        (p, i) =>
          `<span data-seat="${i}" class="seat ${phase === 'play' && (g.mode === 'war' && g.warHand ? g.board.ready.includes(i) : turn === i) ? 'active' : ''}"><small>№${i + 1}</small> ${p.bot ? '🤖' : icons[p.icon]} <span class=nick>${name(i)}</span> ${g.mode === 'memory' ? '<span>★ ' + g.board.scores[i] + '</span>' : '<span class=count>' + p.count + '</span>'}</span>`,
      )
      .join('')
    if (g.mode !== 'durak') {
      variantBoard({ app, g, en, t, titles, label, card, eight, seats, name })
      rackScroll(app)
      countdown()
      return
    }
    const hand = [...players[me].hand].sort(
      (a, b) => a.at(-1).localeCompare(b.at(-1)) || parseInt(a) - parseInt(b),
    )
    app.innerHTML = `<div class=players style="--cols:${n > 6 ? 4 : n};--mobile:${Math.min(4, n)}">${seats}</div>
 <div class=stockline><span class=stock>${g.stock}</span>${g.bottom ? card(g.bottom) : ''}<strong>${g.noTrump ? t('Без козирів') : t('Козир') + ' ' + g.trump}</strong><span class=discard>${t('Відбій')} ${g.discard}</span></div>
 <h2>${g.endsAt ? `<span class=clock role=timer></span>` : ''}${me !== turn ? t('Ходить') + ' ' + name(turn) : turn === g.d ? t('Відбийте останню карту') : g.table.length ? t('Підкиньте або пасуйте') : t('Ваш хід')}</h2>
 <small class=matchup>${name(g.a)} → ${name(g.d)} ${g.taking ? ' · ' + t('забирає') : ''}</small>
 <div class=table>${field(g.table)}</div>
 <div class=hand>${hand.map((c) => card(c, true)).join('') || t('Карт немає')}</div>
 <footer>${
   moves
     .filter((m) => m === 'pass' || m === 'take' || m.startsWith('>'))
     .filter((m, i, all) => all.findIndex((x) => x.replace('.', '') === m.replace('.', '')) === i)
     .map(
       (m) =>
         `<button class=gold data-action="${m}">${m === 'pass' ? t('Пас') : m === 'take' ? t('Забрати') : t('Перевести') + ' ' + label(m.slice(1))}</button>`,
     )
     .join('') || '<small>' + t('Автодобір до 6 після раунду') + '</small>'
 }</footer>`
    rackScroll(app)
    countdown()
  }

  const interval = setInterval(countdown, 250)
  signal.addEventListener('abort', () => {
    clearInterval(interval)
    resetDrag()
    document.body.classList.remove('playing', 'variant')
  })
  listen(window, 'resize', () => {
    const table = app.querySelector('.table')
    if (table && g?.phase === 'play' && !document.querySelector('.flying'))
      table.innerHTML = field(g.table)
  })

  return { update, resetDrag }
}
