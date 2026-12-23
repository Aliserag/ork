import { CONTACT_EMAIL, company, meta } from '@/content/site'
import { SITE, pages, type Page } from '@/content/pages'

const ORG = `${SITE}/#organization`
/** Who we are, for machines. Everything here is also true and visible on the site. */
export const siteGraph = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: company.name, alternateName: ['Ork', 'orkconsulting.com'], inLanguage: 'en-US', publisher: { '@id': ORG } },
    {
      '@type': ['Organization', 'ProfessionalService'], '@id': ORG, name: company.name, legalName: company.legalName, alternateName: 'Ork', url: `${SITE}/`,
      logo: `${SITE}/logo.png`, image: `${SITE}/opengraph-image.png`, slogan: 'Less slop. More muscle.', description: meta.description, foundingDate: '2026', email: CONTACT_EMAIL,
      address: { '@type': 'PostalAddress', addressLocality: 'Cedar Park', addressRegion: 'TX', addressCountry: 'US' },
      founder: { '@type': 'Person', name: 'Ali Serag El-Din', url: 'https://github.com/Aliserag', sameAs: ['https://github.com/Aliserag'] },
      knowsAbout: pages.map((p) => p.nav),
      makesOffer: pages.map((p) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', '@id': `${SITE}/${p.slug}#service`, name: p.nav, url: `${SITE}/${p.slug}` } })),
    },
  ],
}
export const pageGraph = (p: Page) => ({
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebPage', '@id': `${SITE}/${p.slug}`, url: `${SITE}/${p.slug}`, name: p.title, description: p.description, inLanguage: 'en-US', isPartOf: { '@id': `${SITE}/#website` }, about: { '@id': `${SITE}/${p.slug}#service` } },
    { '@type': 'Service', '@id': `${SITE}/${p.slug}#service`, name: p.nav, serviceType: p.nav, description: p.answer, url: `${SITE}/${p.slug}`, provider: { '@type': 'Organization', '@id': ORG, name: company.name, url: `${SITE}/` } },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: company.name, item: `${SITE}/` }, { '@type': 'ListItem', position: 2, name: p.nav, item: `${SITE}/${p.slug}` }] },
  ],
})
