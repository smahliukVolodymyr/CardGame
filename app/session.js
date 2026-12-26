import { createBoard } from './board'
export function openSession({ app, notice, locale, onState }) {
  const { t } = locale
  const controller = new AbortController()
  const { signal } = controller
  let reconnect
  let id = location.hash.slice(1),
    g,
    busy = false,
    joined = false
  const bytes = crypto.getRandomValues(new Uint8Array(18))
  const key = (localStorage.seatKey ||= Array.from(bytes, (b) =>
    b.toString(16).padStart(2, '0'),
  ).join(''))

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
            board.resetDrag()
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
            if (g?.rev !== data.rev) {
              if (data.phase === 'play' && g?.phase !== 'play') onState(data)
              await board.update(data)
              if (!signal.aborted) {
                g = data
                if (data.phase !== 'play') onState(data)
              }
            }
          } finally {
            busy = false
          }
        })
        .catch((err) => {
          console.error(err)
          busy = false
          notice.textContent = t('Оновіть сторінку')
        })
    }
    ws.onclose = (e) => {
      board.resetDrag()
      if (socket !== ws) return
      busy = false
      pending = null
      if (e.code === 4004 || e.code === 4008) {
        joined = false
        notice.textContent = t(e.code === 4004 ? 'Кімната вже закрита' : 'Забагато запитів')
        document.body.classList.remove('playing')
        onState({ phase: 'closed' })
        return
      }
      notice.textContent = joined
        ? t('Відновлюємо зв’язок…')
        : t('Не вдалося підключитися. Спробуйте ще раз.')
      if (joined) {
        reconnect = setTimeout(() => {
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
    pending = {
      key,
      id,
      icon: Number(localStorage.icon) || 0,
      action,
      value,
      name: localStorage.nick,
      rev,
    }
    if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(pending))
    else connect()
  }

  const board = createBoard(app, locale, {
    send,
    signal,
    blocked: () => busy || socket?.readyState !== WebSocket.OPEN,
  })
  window.addEventListener('hashchange', () => location.reload(), { signal })
  if (id && localStorage['room' + id]) send('join')
  return {
    send,
    close() {
      controller.abort()
      clearTimeout(reconnect)
      const ws = socket
      socket = null
      ws?.close()
    },
  }
}
