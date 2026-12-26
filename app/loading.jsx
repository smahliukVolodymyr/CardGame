import { title, description } from './site'
export default function Loading() {
  return (
    <section className="panel welcome intro">
      <div aria-hidden="true" className="deal">
        <span>♣</span>
        <span>♥</span>
        <span>♠</span>
      </div>
      <h1>{title}</h1>
      <p>{description}</p>
      <small role="status">Готуємо ігровий стіл…</small>
      <noscript>Увімкніть JavaScript, щоб створити кімнату або приєднатися до гри.</noscript>
    </section>
  )
}
