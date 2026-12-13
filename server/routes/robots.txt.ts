import { siteUrl } from '#shared/site'

export default defineEventHandler(event => {
  setHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  const sitemap = new URL('sitemap.xml', siteUrl).href
  return `User-agent: *\nDisallow:\n\nSitemap: ${sitemap}\n`
})
