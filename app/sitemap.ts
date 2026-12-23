import type { MetadataRoute } from 'next'
import { SITE, pages } from '@/content/pages'
export const dynamic = 'force-static'
// Change this date when the words change, never on every build.
const updated = '2026-12-23'
export default function sitemap(): MetadataRoute.Sitemap {
  return ['', ...pages.map((p) => p.slug)].map((slug) => ({ url: `${SITE}/${slug}`, lastModified: updated }))
}
