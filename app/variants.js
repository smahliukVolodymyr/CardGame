export function variantBoard({ app, g, en, t, titles, label, card, eight, seats, name }) {
  const { mode, players, turn, me, board: x, moves } = g
  const n = players.length
  const simultaneous = mode === 'war' && g.warHand > 0
  let heading
  const mine = (simultaneous || turn === me) && moves.length > 0
  const text = (uk, eng) => (en ? eng : uk)
  const action = (move, title) => `<button class=gold data-action="${move}">${title}</button>`
  const hand = players[me].hand || []
  const tile = (c, move, click) =>
    `<button class="tile" data-play="${click ? 'eight' : move}" ${mode === 'president' && move ? `data-amount="×${move.split(':')[1]}"` : ''} ${mine && move ? '' : 'disabled'}>${card(c)}</button>`
  let middle = '',
    buttons = '',
    help = '',
    bottom = ''
  if (mode === 'memory') {
    help = text('Знайдено пар', 'Pairs found') + ' · ' + x.scores.reduce((a, b) => a + b, 0) + '/12'
    middle =
      '<div class=memory>' +
      x.board
        .map((c, i) =>
          c === null
            ? '<span></span>'
            : `<button class="${c === 'back' ? 'back' : 'revealed'}" data-memory="${i}" aria-label="${text('Карта', 'Card')} ${i + 1}" ${moves.includes(String(i)) ? `data-action="${i}"` : 'disabled'}>${c === 'back' ? i + 1 : card(c)}</button>`,
        )
        .join('') +
      '</div>'
    buttons = x.pause
      ? text('Перевіряємо пару…', 'Checking pair…')
      : text('Відкрийте дві однакові карти', 'Find two matching cards')
  } else if (simultaneous) {
    const waiting = x.ready.includes(me)
    const contest = x.order.includes(me)
    const first = x.top.length === 1 ? x.top[0] : null
    heading = x.reveal
      ? first === null
        ? text('Однакові старші карти', 'Tied high cards')
        : text('Забирає · ', 'Winner · ') + name(first)
      : !contest
        ? text('Спостерігаєте', 'Watching')
        : waiting
          ? text('Вибір зроблено', 'Card locked')
          : text('Оберіть карту', 'Choose a card')
    help =
      text('Раунд ', 'Round ') +
      x.round +
      '/100 · ' +
      (x.duel
        ? text('Поєдинок', 'Duel')
        : text('На столі ', 'Pile ') + (x.pot + (x.reveal ? 0 : x.ready.length)))
    if (!x.reveal) help += ' · ' + text('Готові ', 'Ready ') + x.ready.length + '/' + x.order.length
    middle = x.order
      .map((i) => {
        const chosen = x.ready.includes(i)
        const face = x.shown.find((item) => item.seat === i)
        const slot = face
          ? card(face.card)
          : `<span class="war-slot ${chosen ? 'back' : 'empty'}">${chosen ? '♠' : '…'}</span>`
        return `<div data-slot="${i}" class="showcard ${x.top.includes(i) ? 'highest' : ''}">${slot}<small>${name(i)}</small></div>`
      })
      .join('')
    bottom = hand
      .filter((c) => c !== x.selected)
      .map((c) => tile(c, moves.includes(c) && c))
      .join('')
    if (!x.reveal && x.previous === me) help += ' · +' + x.collected
    if (!x.reveal && waiting && hand.length === 1)
      bottom = '<small>' + text('Карта на столі', 'Card on table') + '</small>'
    buttons = x.reveal
      ? text('Карти відкрито', 'Cards revealed')
      : waiting
        ? text('Ваша карта · ', 'Your card · ') + label(x.selected)
        : mine
          ? text(
              'Виберіть одну карту. Суперники не бачать ваш вибір.',
              'Choose one card. Your choice stays hidden.',
            )
          : text('Чекаємо на завершення поєдинку', 'Waiting for the duel to end')
  } else if (mode === 'war') {
    help =
      text('Раунд ', 'Round ') +
      x.round +
      '/100 · ' +
      (x.last != null
        ? text('Забирає ', 'Pile goes to ') + name(x.last)
        : text('На столі ', 'Pile ') + x.pot)
    middle =
      x.shown
        .map(
          ({ seat, card: c }) => `<div class=showcard>${card(c)}<small>${name(seat)}</small></div>`,
        )
        .join('') || '<div class="back pile">♠</div>'
    bottom = mine
      ? `<button class="back flipSource" data-play="flip" data-action="flip">♠</button>`
      : ''
    buttons = mine
      ? action('flip', text('Відкрити карту', 'Flip card'))
      : text('Старша карта забирає стіл', 'Highest card takes the pile')
  } else if (mode === 'eights') {
    help = text('Масть', 'Suit') + ' ' + x.suit + ' · ' + t('Колода') + ' ' + x.stock
    middle = card(x.top) + (eight ? card(eight) : '')
    bottom = hand
      .map((c) => (parseInt(c) === 8 ? tile(c, true, true) : tile(c, moves.includes(c) && c)))
      .join('')
    if (eight && mine)
      buttons =
        text('Масть', 'Suit') + ' ' + [...'♠♥♦♣'].map((s) => action(eight + ':' + s, s)).join('')
    else if (moves.includes('draw'))
      buttons = action('draw', x.canDraw ? text('Взяти карту', 'Draw one') : t('Пас'))
    else
      buttons = text('Збіг масті або рангу · 8 змінює масть', 'Match suit or rank · 8 changes suit')
  } else {
    help = x.cards.length
      ? text('Карт для відповіді', 'Cards to beat') + ' · ' + x.cards.length
      : text('Новий раунд · двійка найстарша', 'New round · twos high')
    middle =
      x.cards.map((c) => card(c)).join('') ||
      '<small>' + text('Викладіть карти одного рангу', 'Lead with cards of one rank') + '</small>'
    const ranks = [...new Set(hand.map((c) => parseInt(c)))].sort(
      (a, b) => (a === 2 ? 15 : a) - (b === 2 ? 15 : b),
    )
    bottom = ranks
      .map((r) => {
        const group = hand.filter((c) => parseInt(c) === r)
        const opts = moves.filter((m) => m.startsWith(r + ':'))
        return (
          '<div class=group>' +
          group.map((c, i) => tile(c, opts.length === 1 ? opts[0] : opts[i])).join('') +
          '</div>'
        )
      })
      .join('')
    buttons = moves.includes('pass')
      ? action('pass', t('Пас'))
      : text(
          '×1 — одна карта, ×2 — пара, ×3 — трійка, ×4 — четвірка',
          '×1 single · ×2 pair · ×3 triple · ×4 four of a kind',
        )
  }
  app.innerHTML = `<div class=players style="--cols:${n > 6 ? 4 : n};--mobile:${Math.min(4, n)}">${seats}</div>
 <div class=variant-title>${titles[mode]}${simultaneous ? ' · ' + text('Рука ', 'Hand ') + (hand.length - (x.selected && !x.reveal ? 1 : 0)) + ' · ' + text('Запас ', 'Reserve ') + (players[me].count - hand.length) : ''}</div>
 <h2>${g.endsAt ? '<span class=clock role=timer></span>' : ''}${heading || (mine ? t('Ваш хід') : t('Ходить') + ' ' + name(turn))}</h2>
 <small class=matchup>${help}</small>
 <div class="arena ${mode}">${middle}</div>
 <div class="rack ${mode}">${bottom}</div>
 <footer>${buttons}</footer>`
}
