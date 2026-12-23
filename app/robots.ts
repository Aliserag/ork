import type { MetadataRoute } from 'next'
import { SITE } from '@/content/pages'
export const dynamic = 'force-static'
// Search and answer bots are named so nobody has to guess that they are welcome.
const welcome = ['*', 'Googlebot', 'Bingbot', 'OAI-SearchBot', 'ChatGPT-User', 'GPTBot', 'Claude-SearchBot', 'Claude-User', 'ClaudeBot', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot', 'Applebot-Extended']
export default function robots(): MetadataRoute.Robots {
  return { rules: welcome.map((userAgent) => ({ userAgent, allow: '/' })), sitemap: `${SITE}/sitemap.xml` }
}
