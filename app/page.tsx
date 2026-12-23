import { CONTACT_EMAIL, MAILTO, about, contact, cta, diagram, earlier, footer, footerNav, header, hero, reach, steps, work } from '@/content/site'
import { Links } from '@/components/Links'
import { Living } from '@/components/Living'
import { Wordmark } from '@/components/Mark'
import { Teeth } from '@/components/Teeth'
import { Network, OrkSymbol } from '@/components/Network'
import { Services } from '@/components/Services'

const grounds = ['moss', 'lichen', 'green', 'moss'] as const

export default function Page() {
  return (
    <div className="relative overflow-clip" id="top">
      <a href="#content" className="plain sr-only z-10 bg-moss px-5 py-3 text-fieldstone focus:not-sr-only focus:absolute focus:left-4 focus:top-4">{header.skip}</a>
      <OrkSymbol />
      <Living />

      <header data-ground="moss">
        <div className="wrap over flex h-20 items-center justify-between">
          <a href="#top" className="plain ork font-display text-[2rem] leading-none font-extrabold tracking-[-0.01em]"><Wordmark small /></a>
          <a href="#contact" className="contact-link">{header.contact}</a>
        </div>
      </header>

      <main id="content" tabIndex={-1} className="outline-none">
      <div data-ground="moss">
          <section aria-labelledby="hero-title" className="wrap grid lg:min-h-[calc(100svh-5rem)] items-center gap-y-4 pt-2 pb-14 lg:grid-rows-2 lg:grid-cols-12 lg:py-0">
            <h1 id="hero-title" className="hero-title over lg:col-span-7 lg:self-end" data-swell>{hero.headline}</h1>
            <div className="over max-lg:order-3 lg:col-span-7 lg:row-start-2 lg:self-start">
              <p className="lead mt-3 max-w-[34ch]">{hero.paragraph}</p>
              <p className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4"><a href={MAILTO} className="plain button">{cta}</a><a href="#services-title">{hero.second}</a></p>
            </div>
            <div className="lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1">
              <Network shape="hero" label={diagram.descriptions[0]} className="aspect-square hero-net w-[112%] -ml-[6%]" />
            </div>
          </section>
      </div>

      <section data-ground="moss" aria-label={reach.line} className="reach">
        <div className="over">
          <div className="wrap"><p className="text-[var(--quiet)]">{reach.line}</p></div>
          <div className="solid mt-5 pb-16 lg:pb-20">
          <div className="names">
            <ul>{reach.names.map((n) => <li key={n}>{n}</li>)}</ul>
            <ul aria-hidden="true">{reach.names.map((n) => <li key={n}>{n}</li>)}</ul>
          </div>
          <dl className="stats big wrap mt-10 grid grid-cols-2 gap-x-6 gap-y-8 lg:mt-14 lg:grid-cols-4">
            {reach.stats.map((x) => <div key={x.n} className="flex flex-col-reverse justify-end"><dt>{x.t}</dt><dd>{x.n}</dd></div>)}
          </dl>
          </div>
        </div>
      </section>

      <Services />

      <section data-ground="green" aria-labelledby="steps-title" className="py-24 lg:py-32">
        <Teeth n={13} />
        <div className="wrap over">
          <h2 id="steps-title" className="section-title big-name max-w-[16ch]">{steps.headline}</h2>
          <ol className="mt-12 grid gap-x-10 gap-y-10 lg:mt-16 lg:grid-cols-3">
            {steps.items.map((s) => <li key={s.name}><h3 className="name">{s.name}</h3><p className="lead mt-3 max-w-[24ch]">{s.text}</p></li>)}
          </ol>
          <p className="mt-14"><a href={MAILTO} className="plain button">{cta}</a></p>
        </div>
      </section>

      <section aria-labelledby="work-title" >
        <div data-ground="moss" className="pt-24 pb-4 lg:pt-36 lg:pb-0">
          <Teeth n={1} />
          <div className="wrap over">
            <h2 id="work-title" className="section-title max-w-[16ch]">{work.headline}</h2>
            <p className="lead mt-6 text-balance">{work.intro}</p>
          </div>
        </div>
        {work.items.map((item, i) => {
          const across = item.pattern === 'streams'
          const flip = i % 2 === 1
          return (
            <article key={item.name} data-ground={grounds[i]} className={`${across ? 'lg:min-h-[max(118vh,64rem)]' : 'lg:min-h-[92vh]'} ${across ? 'lg:flex lg:items-end' : 'grid items-center gap-y-8 lg:grid-cols-12'}`}>
              {i > 0 && <Teeth n={i + 1} />}
              <Network shape={item.pattern} w={across ? 1440 : 760} h={across ? 800 : 700}
                className={across ? 'h-[24rem] w-full lg:absolute lg:inset-0 lg:h-full' : `mt-12 h-[25rem] w-full lg:col-span-7 lg:mt-0 lg:h-[88vh] ${flip ? 'lg:order-2' : ''}`} />
              <div className={across ? 'wrap over pt-8 pb-20 lg:pointer-events-none lg:pb-28' : `over px-5 pb-24 lg:col-span-5 lg:py-20 ${flip ? 'lg:pl-[max(2rem,calc((100vw-var(--wide))/2))] lg:pr-8' : 'lg:pl-8 lg:pr-[max(2rem,calc((100vw-var(--wide))/2))]'}`}>
                <div className={across ? 'lg:ml-auto lg:w-[40%] lg:*:pointer-events-auto' : ''}>
                  <h3 className="section-title big-name">{item.name}</h3>
                  <p className="lead mt-5 max-w-[27.5rem]">{item.text}</p>
                  {item.stats && (
                    <dl className="stats mt-7 grid max-w-[30rem] grid-cols-3 gap-x-5">
                      {item.stats.map((x) => <div key={x.n} className="flex flex-col-reverse justify-end"><dt>{x.t}</dt><dd>{x.n}</dd></div>)}
                    </dl>
                  )}
                  {item.sources.length > 0 && (
                    <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
                      {item.sources.map((s) => <li key={s.url}><a href={s.url}>{s.label}</a></li>)}
                    </ul>
                  )}
                </div>
              </div>
            </article>
          )
        })}
      </section>

      <section data-ground="field" aria-labelledby="about-title" className="py-24 lg:py-32">
        <Teeth n={5} />
        <div className="wrap grid items-center gap-12 lg:grid-cols-12">
          <div className="over lg:col-span-6">
            <h2 id="about-title" className="section-title big-name">{about.headline}</h2>
            {about.paragraphs.map((p) => <p key={p} className="lead mt-6">{p}</p>)}
            <p className="mt-8 max-w-[34rem] text-[var(--quiet)]">{earlier.text}</p>
            <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
              {earlier.sources.map((x) => <li key={x.url}><a href={x.url}>{x.label}</a></li>)}
            </ul>
          </div>
          <Network shape="rings" className="aspect-square w-full lg:col-span-6 lg:-mx-[4%] lg:w-[108%]" />
        </div>
      </section>

      <section data-ground="moss" aria-labelledby="contact-title" className="overflow-x-clip pt-10 pb-24 lg:pt-10 lg:pb-32">
        <Teeth n={6} />
        <div className="giant relative left-1/2 aspect-square">
          <Network shape="mark" w={800} h={800} className="absolute inset-0" />
          <div className="pointer-events-none absolute inset-x-[36.5%] top-[50.5%] bottom-[28.5%] z-2 flex flex-col items-center justify-center text-center">
            <h2 id="contact-title" className="section-title mouth-title">{contact.headline}</h2>
            <p className="mt-2">{contact.line}</p>
          </div>
        </div>
        <p id="contact" className="email over mx-auto max-w-none text-center font-display">
          <a href={MAILTO} data-bite className="inline-block">{CONTACT_EMAIL}</a>
        </p>
      </section>
      </main>

      <footer data-ground="moss" className="overflow-clip pb-8 text-[0.8125rem]">
        <p aria-hidden="true" className="over wrap giant-name ork"><Wordmark /></p>
        <nav aria-label={footerNav} className="wrap over mt-10 mb-10"><Links /></nav>
        <div className="wrap over text-[var(--quiet)]"><p>{footer}</p></div>
      </footer>
    </div>
  )
}
