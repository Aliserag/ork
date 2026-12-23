import type { Metadata, Viewport } from 'next'
import { Bricolage_Grotesque, Instrument_Sans } from 'next/font/google'
import { company, meta } from '@/content/site'
import { SITE } from '@/content/pages'
import { siteGraph } from '@/lib/schema'
import './globals.css'

const display = Bricolage_Grotesque({ subsets: ['latin'], axes: ['wdth', 'opsz'], variable: '--font-bricolage', display: 'swap' })
const body = Instrument_Sans({ subsets: ['latin'], weight: ['400', '600'], variable: '--font-instrument', display: 'swap' })

export const viewport: Viewport = { themeColor: '#16302a' }
export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: meta.title,
  description: meta.description,
  applicationName: company.name,
  alternates: { canonical: '/' },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-snippet': -1, 'max-image-preview': 'large', 'max-video-preview': -1 } },
  openGraph: { title: meta.share, description: meta.description, url: '/', type: 'website', siteName: company.name, locale: 'en_US' },
  twitter: { card: 'summary_large_image', title: meta.share, description: meta.description },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-US" className={`${display.variable} ${body.variable}`}>
      <body>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteGraph) }} />
      </body>
    </html>
  )
}
