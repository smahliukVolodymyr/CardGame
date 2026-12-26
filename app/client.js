const en = localStorage.lang === 'en'
const words = {
  'Забагато запитів': 'Too many requests',
  'Усі 50 кімнат зайняті': 'All 50 rooms are occupied',
  'Без козирів': 'No trumps',
  'З козирем': 'With trump',
  Правила: 'Rules',
  'Вас запросили': 'You’re invited',
  'Гра в дурня': 'Durak',
  '2–8 гравців · З друзями або ботами': '2–8 players · Friends or bots',
  'Оберіть іконку': 'Choose an avatar',
  'Ваше ім’я': 'Your name',
  Приєднатися: 'Join game',
  'Створити кімнату': 'Create room',
  'Без реєстрації · Вхід за посиланням': 'No sign-up · Join by link',
  Колода: 'Deck',
  Режим: 'Mode',
  Авто: 'Auto',
  Підкидний: 'Throw-in',
  Перевідний: 'Transfer',
  КІМНАТА: 'ROOM',
  'Хто за столом?': 'Players',
  'Копіювати посилання': 'Copy invite link',
  '+ Бот': '+ Bot',
  'Від двійки': 'Two',
  'Від шістки': 'Six',
  'до туза · По 6 карт на руки': 'to ace · 6 cards each',
  'Почати гру': 'Start game',
  'Чекаємо на початок гри': 'Waiting for the host',
  'До кімнати': 'Lobby',
  Реванш: 'Rematch',
  'Очікуємо на реванш': 'Waiting for a rematch',
  Козир: 'Trump',
  Відбій: 'Discard',
  'Автодобір до 6 після раунду': 'Refill to 6 after each round',
  'Останній добір': 'Last draw',
  Ходить: 'Turn',
  'Відбийте останню карту': 'Beat the last card',
  'Підкиньте або пасуйте': 'Throw in or pass',
  'Ваш хід': 'Your turn',
  забирає: 'taking cards',
  'Перший хід раунду': 'Opening attack',
  'Карт немає': 'No cards left',
  Пас: 'Pass',
  Забрати: 'Take',
  Перевести: 'Transfer',
  Ви: 'You',
  карт: 'cards',
  Подвійна: 'Double',
  '4 тузи · 2 джокери': '4 aces · 2 jokers',
  'Посилання скопійовано': 'Link copied',
  Посилання: 'Invite link',
  'Відновлюємо зв’язок…': 'Reconnecting…',
  'Не вдалося підключитися. Спробуйте ще раз.': 'Connection failed. Try again.',
  'Кімната вже закрита': 'Room closed',
  'Гра вже почалася або вільних місць немає': 'Already playing or room full',
  'Стіл змінився. Повторіть дію': 'Game updated. Try again',
  'Дія недоступна': 'Action unavailable',
  'Оновіть сторінку': 'Refresh the page',
  'Недоступний хід': 'Invalid move',
  Нічия: 'Draw',
  Програв: 'Lost',
  Тема: 'Theme',
  Бот: 'Bot',
  Гравець: 'Player',
}
const t = (s) => (en ? words[s] || s : s)
document.documentElement.lang = en ? 'en' : 'uk'
document.title = en ? 'Kozyr • Durak online' : 'Козир • Дурень онлайн'
document.querySelector('dialog').innerHTML =
  `<div class=row><h2>${t('Правила')}</h2><button onclick="this.closest('dialog').close()">✕</button></div><div class="rules" tabindex="0">` +
  (en
    ? `<p>Be the first to empty your hand once the deck runs out. The last player holding cards loses.</p>
<p>The lowest trump starts. Beat each attack with a higher card of the same suit or a trump. Only a higher trump beats a trump.</p>
<p>Throw in matching ranks, starting with the attacker and moving clockwise past the defender. Passing lasts for the round. You can still throw in after Take. Limit of six attacks or the defender’s starting hand, whichever is smaller.</p>
<p>With transfers enabled, before covering any card you can pass the attack on with the same rank if the next player has enough cards.</p>
<p>Drag a card onto the table or onto the highlighted card to beat it. You can also click or tap a card in your hand.</p>
<p>Each turn lasts 30 seconds. On timeout you lead with the lowest non-trump or lowest trump, pass on throw-ins or take the cards when defending.</p>
<p>Refill to six, defender last. After taking, skip the defender. Otherwise they lead.</p>
<p>Double deck · Two copies of 2–K, four aces and two jokers. The joker matching the trump colour is highest. Any trump beats the other joker, which beats all non-trumps. Without trumps both jokers are unbeatable and the first player is picked randomly. Joker attacks cannot be transferred. Three identical positions after the stock runs out result in a draw.</p>`
    : `<p>Коли колода спорожніє, позбудьтеся всіх карт. Програє той, хто останнім залишиться з картами.</p>
<p>Починає найменший козир. Бийте старшою картою тієї самої масті або козирем. Козир б’є лише старший козир.</p>
<p>Підкидайте ранги зі столу, починаючи з нападника за годинниковою стрілкою повз захисника. Пас діє до кінця раунду. Після «Забрати» ще можна підкидати. Ліміт — до шести атак і не більше, ніж було карт у захисника.</p>
<p>З увімкненим переведенням до першого покриття можна перевести атакою того самого рангу, якщо наступному гравцю вистачає карт.</p>
<p>Перетягніть карту на стіл або на підсвічену карту, щоб її побити. Також можна просто натиснути на карту в руці.</p>
<p>На хід є 30 секунд. Коли час вичерпано, гра ходить наймолодшою некозирною картою (або наймолодшим козирем), під час підкидання пасує, а в захисті забирає карти.</p>
<p>Добір до шести, захисник останній. Якщо він забрав, його пропускають. Якщо відбився, він ходить.</p>
<p>Подвійна колода · По дві копії від двійки до короля, чотири тузи й два джокери. Джокер кольору козиря найсильніший. Другого б’є будь-який козир, а він б’є всі некозирні карти. Без козирів обидва джокери непереможні, перший гравець випадковий. Джокера не переводять. Три однакові позиції після вичерпання колоди дають нічию.</p>`) +
  '</div>'

const app = document.querySelector('main'),
  notice = document.querySelector('#notice')
let id = location.hash.slice(1),
  g,
  busy = false,
  joined = false
const bytes = crypto.getRandomValues(new Uint8Array(18))
const key = (localStorage.seatKey ||= Array.from(bytes, (b) =>
  b.toString(16).padStart(2, '0'),
).join(''))
const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const label = (c) =>
  parseInt(c) === 15
    ? 'Jk' + c.at(-1)
    : ({ 11: 'J', 12: 'Q', 13: 'K', 14: 'A' }[parseInt(c)] || parseInt(c)) + c.at(-1)
function card(c, hand = false) {
  const tag = hand ? 'button' : 'span'
  return `<${tag} data-id="${c}" class="card ${'♥♦☆'.includes(c.at(-1)) ? 'red' : ''}" ${hand ? (g.moves.includes(c) ? `onclick="send('move','${c}')"` : 'disabled') : ''}>${label(c)}${hand && (c.endsWith(g.trump) || (g.trump && parseInt(c) === 15 && c.endsWith('☆') === '♥♦'.includes(g.trump))) ? '<b title=' + t('Козир') + '>♛</b>' : ''}<i>${c.at(-1)}</i></${tag}>`
}
const icons = ['🦊', '🐼', '🐯', '🐸', '🐙', '🐨', '🦉', '🐺']
let icon = Number(localStorage.icon) || 0
function choose(i) {
  icon = i
  localStorage.icon = i
  document.querySelectorAll('.avatar').forEach((el, k) => el.classList.toggle('active', k === i))
}
let draft = JSON.parse(sessionStorage.preferences || '{}')
const titles = en
  ? { durak: 'Durak', war: 'War', eights: 'Crazy Eights', memory: 'Memory', president: 'President' }
  : {
      durak: 'Дурень',
      war: 'П’яниця',
      eights: 'Божевільні вісімки',
      memory: 'Меморі',
      president: 'Президент',
    }
const descriptions = en
  ? {
      war: [
        'Take all the cards or hold the most after 100 rounds.',
        'The 52 cards are split equally. Leftovers go to the first winner. In Classic, flip the top card in turn. In strategy mode everyone secretly chooses one card from a hand starting at 3 or 5 cards within 15 seconds. Missing choices are filled at random. Cards turn over together. All winnings go straight into your hand. If you fall below the starting size, draw from your reserve. Scroll sideways to see every card. Aces are high, twos are low. Suits do not matter.',
        'The highest card wins the pile. Tied leaders with cards flip again. If none can play, the pile carries over to the remaining players. Only Classic puts winnings under the deck. Empty hands watch. A tie for first at the limit is a draw.',
      ],
      eights: [
        'Be the first to play all five cards.',
        'Match the suit or rank on the table. Play an eight on any card and choose the next suit. There are no other special cards.',
        'If you cannot play, draw one and end your turn. When the deck runs out, the discard pile is shuffled except for the top card. If everyone is stuck, the smallest hand wins.',
      ],
      memory: [
        'Find the most pairs among 24 cards.',
        'Turn over two cards. If they match exactly, collect a point and go again. Otherwise both cards turn back over and the next player goes.',
        'Once all 12 pairs have been found, the highest score wins. Equal top scores mean a draw.',
      ],
      president: [
        'Be the first to empty your hand.',
        'All 52 cards are dealt. Lead with one card, a pair, three or four of the same rank. Beat it with the same number of higher cards or pass. From low to high: 3–10, J, Q, K, A, 2. Suits do not matter.',
        'Passing lasts until the table clears. When everyone else passes, the last player to play leads again. No exchanges or special roles.',
      ],
    }
  : {
      war: [
        'Зберіть усі карти або залиштеся з найбільшою кількістю після 100 раундів.',
        '52 карти ділять порівну. Залишок дістанеться переможцю першого раунду. У класичному режимі по черзі відкривайте верхню карту. У стратегічному всі одночасно й таємно вибирають карту з руки. На старті у вас 3 або 5 карт. Через 15 секунд гра випадково вибере карту за тих, хто не встиг. Карти відкриваються разом. Усі виграні карти одразу переходять у руку. Якщо карт менше, ніж на старті, гра автоматично поповнить руку із запасу. Гортайте руку вбік. Туз найстарший, двійка наймолодша. Масть не важлива.',
        'Найстарша карта забирає стіл. Якщо таких кілька, їхні власники, які мають карти, відкривають ще по одній. Якщо ніхто з них не може ходити, боротьбу продовжують решта. Лише в класичному режимі виграш іде під колоду. Без карт можна спостерігати. За рівності лідерів після 100 раундів — нічия.',
      ],
      eights: [
        'Першим позбудьтеся всіх п’яти карт.',
        'Кладіть карту тієї самої масті або того самого рангу, що й на столі. Вісімку можна покласти завжди й вибрати наступну масть. Інших особливих карт немає.',
        'Якщо ходу немає, візьміть одну карту й передайте хід. Коли колода спорожніє, скинуті карти перемішуються, крім верхньої. Якщо всі застрягли, виграє той, у кого найменше карт.',
      ],
      memory: [
        'Знайдіть найбільше пар серед 24 карт.',
        'Відкрийте дві карти. Якщо вони однакові за мастю й рангом, отримайте бал і ходіть ще раз. Якщо різні, карти знову закриються, а хід перейде далі.',
        'Після 12 знайдених пар перемагає гравець із найбільшою кількістю балів. За рівності лідерів — нічия.',
      ],
      president: [
        'Першим позбудьтеся всіх карт.',
        'Роздаються всі 52 карти. Почніть з однієї карти, пари, трійки або четвірки одного рангу. Наступний гравець кладе стільки ж карт вищого рангу або пасує. Від молодшої до старшої — 3–10, J, Q, K, A, 2. Масть не важлива.',
        'Пас діє до очищення столу. Коли всі інші спасували, останній, хто поклав карти, починає новий раунд. Без обміну картами й особливих ролей.',
      ],
    }
function modeBar(selected, locked = false, rules = false) {
  return (
    '<div class="modes">' +
    Object.entries(titles)
      .map(
        ([key, title]) =>
          `<button type=button aria-pressed="${key === selected}" ${locked ? 'disabled' : ''} onclick="${rules ? "showRules('" + key + "')" : "changeSetting('mode','" + key + "')"}">${title}</button>`,
      )
      .join('') +
    '</div>'
  )
}
const originalRules = document.querySelector('dialog .rules').innerHTML
function showRules(mode = g?.mode || draft.mode || 'durak') {
  const box = document.querySelector('dialog .rules')
  const detail =
    mode === 'durak'
      ? originalRules
      : descriptions[mode].map((p) => '<p>' + p + '</p>').join('') +
        `<p>${mode === 'war' ? (en ? 'Classic turns last 30 seconds.' : 'У класичному режимі на хід є 30 секунд.') : en ? 'After 30 seconds the game moves for you.' : 'Через 30 секунд гра зробить хід за вас.'}</p>`
  box.innerHTML = modeBar(mode, false, true) + detail
  box.scrollTop = 0
}
function picker(state, locked) {
  const mode = state.mode || 'durak'
  return (
    modeBar(mode, locked) +
    (mode === 'durak'
      ? ''
      : `<p class=goal>${descriptions[mode][0]}</p><button type=button class=learn onclick="showRules('${mode}');document.querySelector('dialog').showModal()">${t('Правила')} · ${titles[mode]}</button>`)
  )
}
let eight
function selectEight(c) {
  eight = c
  const scroll = app.querySelector('.rack').scrollLeft
  render()
  app.querySelector('.rack').scrollLeft = scroll
}
function variantBoard(seats, name) {
  const { mode, players, turn, me, board: x, moves } = g
  const n = players.length
  const simultaneous = mode === 'war' && g.warHand > 0
  let heading
  const mine = (simultaneous || turn === me) && moves.length > 0
  const text = (uk, eng) => (en ? eng : uk)
  const action = (move, title) =>
    `<button class=gold onclick="send('move','${move}')">${title}</button>`
  const hand = players[me].hand || []
  const tile = (c, move, click) =>
    `<button class="tile" data-play="${click ? 'eight' : move}" ${mode === 'president' && move ? `data-amount="×${move.split(':')[1]}"` : ''} ${mine && move ? `onclick="${click || "send('move','" + move + "')"}"` : 'disabled'}>${card(c)}</button>`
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
            : `<button class="${c === 'back' ? 'back' : 'revealed'}" data-memory="${i}" aria-label="${text('Карта', 'Card')} ${i + 1}" ${moves.includes(String(i)) ? `onclick="send('move','${i}')"` : 'disabled'}>${c === 'back' ? i + 1 : card(c)}</button>`,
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
      ? `<button class="back flipSource" data-play="flip" onclick="send('move','flip')">♠</button>`
      : ''
    buttons = mine
      ? action('flip', text('Відкрити карту', 'Flip card'))
      : text('Старша карта забирає стіл', 'Highest card takes the pile')
  } else if (mode === 'eights') {
    help = text('Масть', 'Suit') + ' ' + x.suit + ' · ' + t('Колода') + ' ' + x.stock
    middle = card(x.top) + (eight ? card(eight) : '')
    bottom = hand
      .map((c) =>
        parseInt(c) === 8
          ? tile(c, true, "selectEight('" + c + "')")
          : tile(c, moves.includes(c) && c),
      )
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
  rackScroll()
  countdown()
}

function changeSetting(key, value) {
  if (joined) return send(key, value)
  draft[key] = value
  sessionStorage.preferences = JSON.stringify(draft)
  document.querySelector('#settings').innerHTML = options(draft)
}
function options(state, n = 1, locked = false) {
  const bar = picker(state, locked)
  if (state.mode === 'war') {
    const hand = state.warHand ?? 3
    return (
      bar +
      `<div class="modes war-settings">${[3, 5, 0].map((v) => `<button type=button aria-pressed="${hand === v}" ${locked ? 'disabled' : ''} onclick="changeSetting('warHand',${v})">${v ? (en ? v + ' cards' : v === 3 ? '3 карти' : '5 карт') : en ? 'Classic' : 'Класичний'}</button>`).join('')}</div>
    <small>${hand ? (en ? 'Choose together · 15 seconds · Simultaneous reveal' : 'Вибір одночасно · 15 секунд · Спільне відкриття') : en ? 'Flip your top card in turn' : 'По черзі відкривайте верхню карту'}</small>`
    )
  }

  if (state.mode && state.mode !== 'durak') return bar
  const size = n > 6 && state.size === 36 ? 52 : state.size || 0
  const toggle = (key, label, on) =>
    `<button type=button class=toggle role=switch aria-checked="${!!on}" ${locked ? 'disabled' : ''} onclick="changeSetting('${key}',${!state[key]})">${label}<span></span></button>`
  return (
    bar +
    `<div>${t('Колода')}</div><div class=choices role=group aria-label="${t('Колода')}">
 ${[0, 36, 52, 102].map((v) => `<button type=button aria-pressed="${size === v}" ${locked || (v === 36 && n > 6) ? 'disabled' : ''} onclick="changeSetting('size',${v})">${v || t('Авто')}</button>`).join('')}</div>
 <small>${size === 102 ? t('4 тузи · 2 джокери') : size ? size + ' ' + t('карт') : en ? '36 cards for 2–4 players, 52 for 5–8' : '36 карт для 2–4 гравців, 52 для 5–8'}</small>
 ${toggle('noTrump', en ? 'Play with trumps' : 'Грати з козирем', !state.noTrump)}
 ${toggle('transfer', en ? 'Allow transfers' : 'Дозволити переведення', state.transfer)}
 <small>${en ? 'Throw-ins are always allowed in turn.' : 'Підкидати можна завжди у свою чергу.'}</small>`
  )
}

function saveForm() {
  if (!joined) {
    const field = document.querySelector('input')
    if (field) localStorage.nick = field.value
  }
}
function welcome() {
  app.innerHTML = `<section class="panel welcome"><div hidden class=fan>${card('12♣')}${card('14♥')}${card('13♠')}</div>
 <h1>${id ? t('Вас запросили') : en ? 'Choose a game' : 'Оберіть гру'}</h1><p>${t('2–8 гравців · З друзями або ботами')}</p>
 <p>${t('Оберіть іконку')}</p><div class=avatars>${icons.map((v, i) => `<button class="avatar ${icon === i ? 'active' : ''}" onclick="choose(${i})">${v}</button>`).join('')}</div><form><input maxlength=18 placeholder="${t('Ваше ім’я')}" aria-label="${t('Ваше ім’я')}">
 ${id ? '' : '<div id=settings>' + options(draft) + '</div>'}
 <button class=gold>${id ? t('Приєднатися') : t('Створити кімнату')}</button></form>
 <p>${t('Без реєстрації · Вхід за посиланням')}</p></section>`
  app.querySelector('input').value = localStorage.nick || ''

  app.querySelector('form').onsubmit = (e) => {
    e.preventDefault()
    localStorage.nick = app.querySelector('input').value.trim()
    id ? send('join') : send('create', draft)
  }
}
let socket,
  pending,
  queue = Promise.resolve(),
  retry = 500
function connect() {
  const ws = (socket = new WebSocket(
    (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/game',
  ))
  ws.onopen = () => {
    if (pending) ws.send(JSON.stringify(pending))
    else if (joined) ws.send(JSON.stringify({ id, key, action: 'join' }))
  }
  ws.onmessage = (event) => {
    const data = JSON.parse(event.data)
    if (data.remaining != null) data.endsAt = performance.now() + data.remaining
    queue = queue
      .then(async () => {
        if (socket !== ws) return
        pending = null
        retry = 500
        if (data.error) {
          resetDrag()
          notice.textContent = t(data.error)
          busy = false
          return
        }
        joined = true
        id = data.id
        if (location.hash !== '#' + id) history.replaceState(history.state, '', '#' + id)
        localStorage['room' + id] = 'yes'
        notice.textContent = ''
        busy = true
        try {
          if (g?.rev !== data.rev) await update(data)
        } finally {
          busy = false
        }
      })
      .catch(() => {
        busy = false
        location.reload()
      })
  }
  ws.onclose = (e) => {
    resetDrag()
    if (socket !== ws) return
    busy = false
    pending = null
    if (e.code === 4004 || e.code === 4008) {
      joined = false
      notice.textContent = t(e.code === 4004 ? 'Кімната вже закрита' : 'Забагато запитів')
      document.body.classList.remove('playing')
      app.innerHTML = '<a href="/">' + (en ? 'New game' : 'Нова гра') + '</a>'
      return
    }
    notice.textContent = joined
      ? t('Відновлюємо зв’язок…')
      : t('Не вдалося підключитися. Спробуйте ще раз.')
    if (joined) {
      setTimeout(() => {
        if (socket === ws) connect()
      }, retry)
      retry = Math.min(10000, retry * 2)
    }
  }
}
function send(action, value, rev = g?.rev) {
  if (busy) return
  if (joined && socket?.readyState !== WebSocket.OPEN) return
  busy = true
  pending = { key, id, icon, action, value, name: localStorage.nick, rev }
  if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(pending))
  else connect()
}
async function invite() {
  try {
    await navigator.clipboard.writeText(location.href)
    notice.textContent = t('Посилання скопійовано')
  } catch {
    prompt(t('Посилання'), location.href)
  }
}
function field(table) {
  const across =
    table.length > 3 && innerWidth < 700 && innerHeight > 480 ? 3 : Math.max(1, table.length)
  return table.length
    ? `<div class=field style="--across:${across};--rows:${Math.ceil(table.length / across)}">${table.map((pair) => '<div class=pair>' + pair.map((c) => card(c)).join('') + '</div>').join('')}</div>`
    : `<p>${t('Перший хід раунду')}</p>`
}
let drag = null,
  dropped = null
function resetDrag() {
  const d = drag || dropped
  d?.ghost?.remove()
  d?.source.classList.remove('lifted')
  d?.target.classList.remove('aim', 'over')
  drag = dropped = null
}
function inside(d, x, y) {
  const r = d.target.getBoundingClientRect()
  const pad = d.target.matches('.pair') ? 14 : 0
  return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad
}
app.addEventListener('pointerdown', (e) => {
  const source = e.target.closest(
    '.hand button:enabled, .rack button:enabled, .memory button.back:enabled',
  )
  if (!source || busy || drag || dropped || !e.isPrimary || e.button !== 0) return
  const target =
    g.mode !== 'durak'
      ? app.querySelector('.arena')
      : g.turn === g.d
        ? [...app.querySelectorAll('.pair')].findLast((p) => p.children.length === 1)
        : app.querySelector('.table')
  if (!target) return
  source.setPointerCapture(e.pointerId)
  drag = {
    source,
    target,
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    rect: source.getBoundingClientRect(),
  }
})
app.addEventListener('pointermove', (e) => {
  const d = drag
  if (!d || d.id !== e.pointerId) return
  const dx = e.clientX - d.x,
    dy = e.clientY - d.y
  if (!d.ghost) {
    if (Math.hypot(dx, dy) < 6) return
    const face = (d.ghost = document.createElement('span'))
    const original = d.source.querySelector('.card') || d.source
    face.className =
      (original.classList.contains('back') ? 'back' : 'card') +
      ' dragging' +
      (original.classList.contains('red') ? ' red' : '')
    face.innerHTML = original.innerHTML
    Object.assign(face.style, {
      left: d.rect.left + 'px',
      top: d.rect.top + 'px',
      width: d.rect.width + 'px',
      height: d.rect.height + 'px',
      fontSize: getComputedStyle(original).fontSize,
    })
    document.body.append(face)
    d.source.classList.add('lifted')
    d.target.classList.add('aim')
  }
  d.ghost.style.transform = 'translate3d(' + dx + 'px,' + dy + 'px,0) rotate(-5deg) scale(1.06)'
  d.target.classList.toggle('over', inside(d, e.clientX, e.clientY))
})
app.addEventListener('pointerup', (e) => {
  const d = drag
  if (!d || e.pointerId !== d.id) return
  drag = null
  if (!d.ghost) return
  dropped = d
  d.target.classList.remove('aim', 'over')
  // A drag can also synthesize a click on the captured button.
  const suppress = (ev) => {
    ev.preventDefault()
    ev.stopImmediatePropagation()
  }
  d.source.addEventListener('click', suppress, { capture: true, once: true })
  setTimeout(() => d.source.removeEventListener('click', suppress, true), 350)
  if (!inside(d, e.clientX, e.clientY) || busy || socket?.readyState !== WebSocket.OPEN) {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      flight(d.ghost, d.source, d.source.dataset.id || d.source.querySelector('.card')?.dataset.id)
    resetDrag()
    return
  }
  if (d.source.dataset.play === 'eight') {
    const c = d.source.querySelector('.card').dataset.id
    resetDrag()
    selectEight(c)
    return
  }
  send('move', d.source.dataset.play ?? d.source.dataset.memory ?? d.source.dataset.id)
})
for (const type of ['pointercancel', 'lostpointercapture'])
  app.addEventListener(type, (e) => {
    if (drag?.id === e.pointerId) resetDrag()
  })
window.addEventListener('blur', () => {
  if (drag) resetDrag()
})
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && drag) resetDrag()
})

function flight(from, to, c, delay = 0) {
  if (!from || !to) return
  const a = from.getBoundingClientRect(),
    b = to.getBoundingClientRect()
  const el = document.createElement('span')
  if (c) el.innerHTML = card(c)
  const face = el.firstChild || el
  if (!c) face.className = 'back'
  face.classList.add('flying')
  const w = to.classList.contains('card') ? to.offsetWidth : 46,
    h = w * 1.4
  Object.assign(face.style, {
    left: b.left + (b.width - w) / 2 + 'px',
    top: b.top + (b.height - h) / 2 + 'px',
    width: w + 'px',
    height: h + 'px',
    fontSize: w < 60 ? '14px' : '20px',
    padding: '4px',
  })
  if (c) face.querySelector('i').style.fontSize = w * 0.4 + 'px'
  document.body.append(face)
  const x = a.left + a.width / 2 - b.left - b.width / 2,
    y = a.top + a.height / 2 - b.top - b.height / 2
  const end = to.matches('.pair span+span') ? 'rotate(6deg)' : 'rotate(0deg)'
  if (to.classList.contains('card')) to.style.visibility = 'hidden'
  const placing = to.closest('.table')
  const carried = from.classList?.contains('dragging')
  const duration = !from.classList
    ? 680
    : placing
      ? carried
        ? 580
        : from.closest('.hand')
          ? 1750
          : 1000
      : 420
  const startScale = Math.min(1.25, a.width / w)
  const anim = face.animate(
    [
      { transform: `translate(${x}px,${y}px) rotate(-5deg) scale(${placing ? startScale : 0.78})` },
      {
        transform: `translate(${x * 0.44}px,${y * 0.44 - (carried ? 12 : placing ? 48 : 25)}px) rotate(-4deg) scale(1.06)`,
        offset: 0.52,
      },
      ...(placing
        ? [
            { transform: end + ' translateY(-3px) scale(1.04)', offset: 0.86 },
            { transform: end + ' scale(.98)', offset: 0.95 },
          ]
        : []),
      { transform: end },
    ],
    { duration, delay, easing: 'ease-in-out', fill: 'both' },
  )
  anim.finished.then(() => {
    face.remove()
    to.style.visibility = ''
  })
  return anim.finished
}
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
function countdown() {
  const clock = document.querySelector('.clock')
  if (!clock || !g?.endsAt) return
  const seconds = Math.max(0, Math.ceil((g.endsAt - performance.now()) / 1000))
  clock.textContent = '0:' + String(seconds).padStart(2, '0')
  clock.classList.toggle('urgent', seconds <= 5)
}
setInterval(countdown, 250)
function rackScroll() {
  const rack = app.querySelector('.rack,.hand')
  if (!rack) return
  rack.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || !e.deltaY || rack.scrollWidth <= rack.clientWidth) return
      e.preventDefault()
      rack.scrollLeft += e.deltaY
    },
    { passive: false },
  )
}
function animated() {
  return !document.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches
}
async function variantUpdate(data) {
  const prev = g
  const playing = prev?.phase === 'play' && data.mode === prev.mode
  const war = playing && data.mode === 'war' && data.warHand
  // A peer can lock in a choice while this player is still dragging.
  if (war && drag && !data.board.reveal && !prev.board.reveal && data.moves.length) {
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
  const played = dropped?.ghost?.getBoundingClientRect()
  const sourceCard = dropped?.source.querySelector('.card')?.dataset.id
  const memoryIndex = dropped?.source.dataset.memory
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
  if (drag) resetDrag()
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
          (dropped?.source === source ? dropped?.ghost : null) ||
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
  document.body.classList.toggle('variant', g.phase === 'play' && g.mode !== 'durak')
  document.body.classList.toggle('playing', g.phase === 'play')
  const { me, players, turn, phase, moves } = g,
    n = players.length,
    host = me === 0,
    lobby = phase === 'lobby'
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
        `<span data-seat="${i}" class="seat ${phase === 'play' && (g.mode === 'war' && g.warHand ? g.board.ready.includes(i) : turn === i) ? 'active' : ''}"><small>№${i + 1}</small> ${p.bot ? '🤖' : icons[p.icon]} <span class=nick>${name(i)}</span> ${lobby ? (i === 0 ? '♛' : host && p.bot ? `<button class=remove aria-label="${en ? 'Remove' : 'Видалити'} ${name(i)}" onclick="send('remove',${i})">×</button>` : '') : g.mode === 'memory' ? '<span>★ ' + g.board.scores[i] + '</span>' : '<span class=count>' + p.count + '</span>'}</span>`,
    )
    .join('')
  if (lobby) {
    app.innerHTML = `<section class=panel><strong>${t('КІМНАТА')} · ${n}/8</strong><h2>${t('Хто за столом?')}</h2>${seats}<p><button onclick="invite()">${t('Копіювати посилання')}</button>${host && n < 8 ? `<button onclick="send('bot')">${t('+ Бот')}</button>` : ''}</p>
 <div id=settings>${options(g, n, !host)}</div>
 ${host ? `<button class=gold onclick="send('start')" ${n < 2 ? 'disabled' : ''}>${t('Почати гру')}</button>` : t('Чекаємо на початок гри')}</section>`
    return
  }
  if (phase === 'end') {
    app.innerHTML = `<h1>${g.mode !== 'durak' ? (g.winner == null ? t('Нічия') : (en ? 'Winner · ' : 'Перемога · ') + name(g.winner)) : g.result === 'Нічия' ? t('Нічия') : t('Програв') + ' ' + esc(g.result.slice(8))}</h1>${seats}<p>${host ? `<button onclick="send('reset')">${t('До кімнати')}</button><button class=gold onclick="send('start')">${t('Реванш')}</button>` : t('Очікуємо на реванш')}</p>`
    return
  }
  if (g.mode !== 'durak') return variantBoard(seats, name)
  const hand = players[me].hand.sort(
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
         `<button class=gold onclick="send('move','${m}')">${m === 'pass' ? t('Пас') : m === 'take' ? t('Забрати') : t('Перевести') + ' ' + label(m.slice(1))}</button>`,
     )
     .join('') || '<small>' + t('Автодобір до 6 після раунду') + '</small>'
 }</footer>`
  rackScroll()
  countdown()
}
Object.assign(window, { showRules, selectEight, send, choose, changeSetting, saveForm, invite })
welcome()
if (id && localStorage['room' + id]) send('join')

addEventListener('resize', () => {
  const table = app.querySelector('.table')
  if (table && g?.phase === 'play' && !document.querySelector('.flying'))
    table.innerHTML = field(g.table)
})
window.onhashchange = () => location.reload()
