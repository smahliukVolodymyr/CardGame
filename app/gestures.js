export function bindGestures({ flight, app, current, blocked, send, selectEight, listen }) {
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
  listen(app, 'pointerdown', (e) => {
    const source = e.target.closest(
      '.hand button:enabled, .rack button:enabled, .memory button.back:enabled',
    )
    if (!source || blocked() || drag || dropped || !e.isPrimary || e.button !== 0) return
    const target =
      current().mode !== 'durak'
        ? app.querySelector('.arena')
        : current().turn === current().d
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
  listen(app, 'pointermove', (e) => {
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
  listen(app, 'pointerup', (e) => {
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
    if (!inside(d, e.clientX, e.clientY) || blocked()) {
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
        flight(
          d.ghost,
          d.source,
          d.source.dataset.id || d.source.querySelector('.card')?.dataset.id,
        )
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
    listen(app, type, (e) => {
      if (drag?.id === e.pointerId) resetDrag()
    })
  listen(window, 'blur', () => {
    if (drag) resetDrag()
  })
  listen(window, 'keydown', (e) => {
    if (e.key === 'Escape' && drag) resetDrag()
  })

  listen(app, 'click', (e) => {
    const button = e.target.closest('button:enabled')
    if (!button || blocked()) return
    const move = button.dataset.action ?? button.dataset.play
    if (move === 'eight') selectEight(button.querySelector('.card').dataset.id)
    else if (move) send('move', move)
  })
  return {
    resetDrag,
    get drag() {
      return drag
    },
    get dropped() {
      return dropped
    },
  }
}
