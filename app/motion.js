export function animateCard(card, from, to, c, delay = 0) {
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
export function rackScroll(app) {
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
export function animated() {
  return !document.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches
}
