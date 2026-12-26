import Game from './Game'
import Loading from './loading'
import { description, siteUrl } from './site'
export default function Page() {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Козир',
    url: siteUrl + '/',
    description,
    image: siteUrl + '/kozyr-social.png',
    applicationCategory: 'GameApplication',
    operatingSystem: 'Web',
    inLanguage: ['uk', 'en'],
    offers: { '@type': 'Offer', price: 0, priceCurrency: 'UAH' },
  }
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
      />
      <Game>
        <Loading />
      </Game>
    </>
  )
}
