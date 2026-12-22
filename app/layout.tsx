import type { Metadata, Viewport } from 'next'
import { Bricolage_Grotesque, Instrument_Sans } from 'next/font/google'
import { CONTACT_EMAIL, company, meta } from '@/content/site'
import './globals.css'

const display = Bricolage_Grotesque({ subsets: ['latin'], axes: ['wdth', 'opsz'], variable: '--font-bricolage', display: 'swap' })
const body = Instrument_Sans({ subsets: ['latin'], weight: ['400', '600'], variable: '--font-instrument', display: 'swap' })

export const viewport: Viewport = { themeColor: '#eef1ec' }
export const metadata: Metadata = {
  title: meta.title,
  description: meta.description,
  openGraph: { title: meta.title, description: meta.description, type: 'website', siteName: company.name },
}

const organization = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: company.name,
  legalName: company.legalName,
  foundingDate: '2026',
  address: { '@type': 'PostalAddress', addressLocality: 'Cedar Park', addressRegion: 'TX', addressCountry: 'US' },
  ...(CONTACT_EMAIL.includes('@') && { email: CONTACT_EMAIL }),
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-US" className={`${display.variable} ${body.variable}`}>
      <body>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }} />
      </body>
    </html>
  )
}
