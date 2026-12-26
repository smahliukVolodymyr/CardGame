import { siteUrl } from './site'
export default function robots() {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/healthz', '/game'] },
    sitemap: siteUrl + '/sitemap.xml',
  }
}
