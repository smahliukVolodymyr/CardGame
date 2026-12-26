import './globals.css'
import { siteUrl, title, description } from './site'

const image = {
  url: '/kozyr-social.png',
  width: 1200,
  height: 630,
  alt: 'Козир — п’ять карткових ігор для 2–8 гравців',
}
export const metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  applicationName: 'Козир',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'uk_UA',
    url: '/',
    siteName: 'Козир',
    title,
    description,
    images: [image],
  },
  twitter: { card: 'summary_large_image', title, description, images: [image] },
}
export default function Layout({ children }) {
  return (
    <html lang="uk">
      <body>{children}</body>
    </html>
  )
}
