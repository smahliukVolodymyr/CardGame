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
export const icons = ['🦊', '🐼', '🐯', '🐸', '🐙', '🐨', '🦉', '🐺']
export function catalog(en) {
  const t = (s) => (en ? words[s] || s : s)

  const titles = en
    ? {
        durak: 'Durak',
        war: 'War',
        eights: 'Crazy Eights',
        memory: 'Memory',
        president: 'President',
      }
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

  descriptions.durak = en
    ? [
        'Be the first to empty your hand once the deck runs out. The last player holding cards loses.',
        'The lowest trump starts. Beat each attack with a higher card of the same suit or a trump. Only a higher trump beats a trump.',
        'Throw in matching ranks, starting with the attacker and moving clockwise past the defender. Passing lasts for the round. You can still throw in after Take. Limit of six attacks or the defender’s starting hand, whichever is smaller.',
        'With transfers enabled, before covering any card you can pass the attack on with the same rank if the next player has enough cards.',
        'Drag a card onto the table or onto the highlighted card to beat it. You can also click or tap a card in your hand.',
        'Each turn lasts 30 seconds. On timeout you lead with the lowest non-trump or lowest trump, pass on throw-ins or take the cards when defending.',
        'Refill to six, defender last. After taking, skip the defender. Otherwise they lead.',
        'Double deck · Two copies of 2–K, four aces and two jokers. The joker matching the trump colour is highest. Any trump beats the other joker, which beats all non-trumps. Without trumps both jokers are unbeatable and the first player is picked randomly. Joker attacks cannot be transferred. Three identical positions after the stock runs out result in a draw.',
      ]
    : [
        'Коли колода спорожніє, позбудьтеся всіх карт. Програє той, хто останнім залишиться з картами.',
        'Починає найменший козир. Бийте старшою картою тієї самої масті або козирем. Козир б’є лише старший козир.',
        'Підкидайте ранги зі столу, починаючи з нападника за годинниковою стрілкою повз захисника. Пас діє до кінця раунду. Після «Забрати» ще можна підкидати. Ліміт — до шести атак і не більше, ніж було карт у захисника.',
        'З увімкненим переведенням до першого покриття можна перевести атакою того самого рангу, якщо наступному гравцю вистачає карт.',
        'Перетягніть карту на стіл або на підсвічену карту, щоб її побити. Також можна просто натиснути на карту в руці.',
        'На хід є 30 секунд. Коли час вичерпано, гра ходить наймолодшою некозирною картою (або наймолодшим козирем), під час підкидання пасує, а в захисті забирає карти.',
        'Добір до шести, захисник останній. Якщо він забрав, його пропускають. Якщо відбився, він ходить.',
        'Подвійна колода · По дві копії від двійки до короля, чотири тузи й два джокери. Джокер кольору козиря найсильніший. Другого б’є будь-який козир, а він б’є всі некозирні карти. Без козирів обидва джокери непереможні, перший гравець випадковий. Джокера не переводять. Три однакові позиції після вичерпання колоди дають нічию.',
      ]
  return { en, t, titles, descriptions }
}
