import { CONTACT_EMAIL, about, contact, diagram, footer, header, hero, work } from '@/content/site'
import { Living } from '@/components/Living'
import { Mark, Wordmark } from '@/components/Mark'
import { Teeth } from '@/components/Teeth'
import { Network, OrkSymbol } from '@/components/Network'
import { Services } from '@/components/Services'

const grounds = ['moss', 'green', 'lichen', 'moss'] as const

export default function Page() {
  return (
    <div className="relative overflow-clip" id="top">
      <a href="#content" className="plain sr-only z-10 bg-moss px-5 py-3 text-fieldstone focus:not-sr-only focus:absolute focus:left-4 focus:top-4">{header.skip}</a>
      <OrkSymbol />
      <Living />

      <header data-ground="field">
        <div className="wrap over flex h-20 items-center justify-between">
          <a href="#top" className="plain ork font-display text-[2rem] leading-none font-extrabold tracking-[-0.01em]"><Wordmark /></a>
          <a href="#contact">{header.contact}</a>
        </div>
      </header>

      <main id="content" tabIndex={-1} className="outline-none">
      <div data-ground="field">
          <section aria-labelledby="hero-title" className="wrap grid lg:min-h-[calc(100svh-5rem)] items-center gap-y-4 pt-2 pb-14 lg:grid-rows-2 lg:grid-cols-12 lg:py-0">
            <h1 id="hero-title" className="hero-title over lg:col-span-7 lg:self-end" data-swell>{hero.headline}</h1>
            <div className="over max-lg:order-3 lg:col-span-7 lg:row-start-2 lg:self-start">
              <p className="mt-2 max-w-[54ch]">{hero.paragraph}</p>
              <p className="mt-4 text-[var(--quiet)]">{hero.status}</p>
            </div>
            <div className="lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1">
              <Network shape="hero" label={diagram.descriptions[0]} className="aspect-square w-[108%] -ml-[4%] lg:ml-0 lg:w-[min(58vw,96svh,1000px)]" />
            </div>
          </section>
      </div>

      <Services />

      <section aria-labelledby="work-title" >
        <div data-ground="moss" className="pt-24 pb-4 lg:pt-36 lg:pb-0">
          <Teeth n={1} />
          <div className="wrap over">
            <h2 id="work-title" className="section-title max-w-[14ch]">{work.headline}</h2>
            <p className="lead mt-6">{work.intro}</p>
          </div>
        </div>
        {work.items.map((item, i) => {
          const across = item.pattern === 'streams'
          const flip = i % 2 === 1
          return (
            <article key={item.name} data-ground={grounds[i]} className={`lg:min-h-[92vh] ${across ? 'lg:flex lg:items-end' : 'grid items-center gap-y-8 lg:grid-cols-12'}`}>
              {i > 0 && <Teeth n={i + 1} />}
              <Network shape={item.pattern} w={across ? 1440 : 760} h={across ? 800 : 700}
                className={across ? 'h-[24rem] w-full lg:absolute lg:inset-0 lg:h-full' : `mt-12 h-[25rem] w-full lg:col-span-7 lg:mt-0 lg:h-[88vh] ${flip ? 'lg:order-2' : ''}`} />
              <div className={across ? 'wrap over pt-8 pb-20 lg:pointer-events-none lg:pb-28' : `over px-5 pb-24 lg:col-span-5 lg:py-20 ${flip ? 'lg:pl-[max(2rem,calc((100vw-var(--wide))/2))] lg:pr-8' : 'lg:pl-8 lg:pr-[max(2rem,calc((100vw-var(--wide))/2))]'}`}>
                <div className={across ? 'lg:ml-auto lg:w-[40%] lg:*:pointer-events-auto' : ''}>
                  <h3 className="section-title big-name">{item.name}</h3>
                  <p className="lead mt-5 max-w-[27.5rem]">{item.text}</p>
                  {item.sources.length > 0 && (
                    <ul className="mt-6 space-y-2">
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
          </div>
          <Network shape="rings" className="aspect-square w-full lg:col-span-6 lg:-mx-[4%] lg:w-[108%]" />
        </div>
      </section>

      <section data-ground="moss" aria-labelledby="contact-title" className="overflow-x-clip pt-24 pb-36 lg:pt-28 lg:pb-44">
        <Teeth n={6} />
        <div className="relative left-1/2 aspect-square -ml-[26rem] w-[52rem] lg:-ml-[28rem] lg:w-[56rem]">
          <Network shape="mark" w={800} h={800} className="absolute inset-0" />
          <div id="contact" className="pointer-events-none absolute inset-x-[36.5%] top-[50.5%] bottom-[28.5%] z-2 flex scroll-mt-[25rem] lg:scroll-mt-[28.5rem] flex-col items-center justify-center text-center *:pointer-events-auto">
            <h2 id="contact-title" className="section-title">{contact.headline}</h2>
            <p className="mt-2">{contact.line}</p>
            <p className="max-w-full font-display text-[1rem] font-semibold lg:text-[1.125rem]">
              <a href={`mailto:${CONTACT_EMAIL}`} data-bite className="inline-block leading-tight">{CONTACT_EMAIL.split('@')[0]}<wbr />@{CONTACT_EMAIL.split('@')[1]}</a>
            </p>
          </div>
        </div>
      </section>
      </main>

      <footer data-ground="moss" className="pb-10 text-[0.8125rem]">
        <div className="wrap over flex items-center gap-3 text-[var(--quiet)]"><Mark className="size-5 shrink-0" /><p>{footer}</p></div>
      </footer>
    </div>
  )
}
