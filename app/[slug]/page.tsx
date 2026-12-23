import type { Metadata } from 'next'
import { CONTACT_EMAIL, SERVICE_GROUNDS, company, footer, header, mail, meta } from '@/content/site'
import { pageLabels as t, pages } from '@/content/pages'
import { Links } from '@/components/Links'
import { Wordmark } from '@/components/Mark'
import { Network } from '@/components/Network'
import { Teeth } from '@/components/Teeth'
import { pageGraph } from '@/lib/schema'

type Props = { params: Promise<{ slug: string }> }
export const dynamicParams = false
export const generateStaticParams = () => pages.map(({ slug }) => ({ slug }))
const find = async (params: Props['params']) => { const { slug } = await params; return pages.find((p) => p.slug === slug)! }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await find(params)
  const image = { url: '/opengraph-image.png', width: 1200, height: 630, alt: meta.imageAlt }
  return {
    title: p.title, description: p.description, alternates: { canonical: `/${p.slug}` },
    openGraph: { title: p.title, description: p.description, url: `/${p.slug}`, type: 'website', siteName: company.name, locale: 'en_US', images: [image] },
    twitter: { card: 'summary_large_image', title: p.title, description: p.description, images: [image] },
  }
}

export default async function ServicePage({ params }: Props) {
  const p = await find(params)
  const ground = SERVICE_GROUNDS[p.state - 1] === 'field' ? 'moss' : SERVICE_GROUNDS[p.state - 1]
  return (
    <div className="relative overflow-clip" id="top">
      <a href="#content" className="plain sr-only z-10 bg-moss px-5 py-3 text-fieldstone focus:not-sr-only focus:absolute focus:left-4 focus:top-4">{header.skip}</a>
      <header data-ground={ground}>
        <div className="wrap over flex h-20 items-center justify-between">
          <a href="/" className="plain ork font-display text-[2rem] leading-none font-extrabold tracking-[-0.01em]"><Wordmark small /></a>
          <a href={mail(p.act)} className="contact-link">{header.contact}</a>
        </div>
      </header>
      <main id="content" tabIndex={-1} className="outline-none">
        <section data-ground={ground} className="pb-16 lg:pb-20">
          <div className="wrap grid items-center gap-x-8 lg:grid-cols-12">
            <div className="over pt-6 lg:col-span-7 lg:py-16">
              <p className="tag font-semibold text-[var(--quiet)]"><a href="/">{t.home}</a> / {p.nav}</p>
              <h1 className="section-title big-name mt-5 max-w-[18ch]">{p.h1}</h1>
              <p className="lead mt-6 max-w-[38rem]">{p.answer}</p>
              <p className="mt-8"><a href={mail(p.act)} className="plain button">{p.act}</a></p>
            </div>
            <Network shape="service" state={p.state} className="mx-auto mt-10 aspect-square w-full max-w-[420px] lg:col-span-5 lg:mt-0 lg:max-w-none" />
          </div>
        </section>
        <article data-ground="field" className="pt-16 pb-20 lg:pt-24 lg:pb-28">
          <Teeth n={5} />
          <div className="wrap over grid gap-x-16 gap-y-14 lg:grid-cols-2 lg:gap-y-20">
            {p.sections.map((s) => (
              <section key={s.h}>
                <h2 className="name">{s.h}</h2>
                {s.p?.map((x) => <p key={x} className="mt-4">{x}</p>)}
                {s.list && <ul className="gets mt-5 space-y-2">{s.list.map((x) => <li key={x}>{x}</li>)}</ul>}
              </section>
            ))}
          </div>
        </article>
        <section data-ground="lichen" aria-labelledby="faq-title" className="py-20 lg:py-28">
          <Teeth n={3} />
          <div className="wrap over">
            <h2 id="faq-title" className="section-title">{t.faqs}</h2>
            <div className="mt-10 grid gap-x-16 gap-y-10 lg:mt-14 lg:grid-cols-3">
              {p.faqs.map((f) => <div key={f.q}><h3 className="faq">{f.q}</h3><p className="mt-3">{f.a}</p></div>)}
            </div>
            <p className="mt-14 max-w-none text-[0.9375rem]">{t.sources}: {p.sources.map((s, i) => <span key={s.url}>{i > 0 && ', '}<a href={s.url}>{s.label}</a></span>)}</p>
          </div>
        </section>
        <section data-ground="moss" aria-labelledby="more-title" className="py-20 lg:py-28">
          <Teeth n={6} />
          <div className="wrap over">
            <p className="max-w-none"><a href={mail(p.act)} className="plain button">{p.act}</a> <span className="ml-0 mt-5 block sm:ml-5 sm:mt-0 sm:inline">{CONTACT_EMAIL}</span></p>
            <h2 id="more-title" className="name mt-16">{t.more}</h2>
            <Links skip={p.slug} className="mt-6" />
          </div>
        </section>
      </main>
      <footer data-ground="moss" className="pb-8 text-[0.8125rem]"><div className="wrap over text-[var(--quiet)]"><p>{footer}</p></div></footer>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageGraph(p)) }} />
    </div>
  )
}
