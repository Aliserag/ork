import { SERVICE_GROUNDS, diagram, mail, pains, services } from '@/content/site'
import { pages } from '@/content/pages'
import { Network } from './Network'
import { Progress } from './Progress'
import { Teeth } from './Teeth'


export function Services() {
  return (
    <section aria-labelledby="services-title">
      <div data-ground="field" className="pt-20 pb-2 lg:pt-28">
        <div className="wrap over mb-24 lg:mb-36">
          <h2 className="section-title">{pains.headline}</h2>
          <ul className="pains mt-8 lg:mt-12">
            {pains.items.map((p) => <li key={p.text}><a href={`#${p.to}`} className="plain"><span>{p.text}</span> <span className="answer">{p.answer}</span></a></li>)}
          </ul>
        </div>
        <div className="wrap over"><h2 id="services-title" className="section-title max-w-[20ch]">{services.headline}</h2></div>
      </div>
      <div className="relative">
        {services.items.map((s, i) => (
          <article key={s.id} id={s.id} data-ground={SERVICE_GROUNDS[i]} className="flex flex-col justify-center pt-10 pb-20 lg:min-h-[108vh] lg:py-24 first:lg:min-h-[96vh]">
            {i > 0 && <Teeth n={i + 7} />}
            <div className="wrap items-center lg:grid lg:grid-cols-12 lg:gap-8">
              <Network shape="service" state={i + 1} className={`service-still mx-auto mb-8 aspect-square service-phone max-w-[640px] lg:col-span-7 lg:row-start-1 lg:hidden ${i % 2 ? 'lg:col-start-1' : 'lg:col-start-6'}`} label={diagram.descriptions[i + 1]} />
              <div className={`service-words over lg:col-span-5 lg:row-start-1 ${i % 2 ? 'lg:col-start-8 min-[1024px]:max-[1500px]:pr-12' : 'lg:col-start-1'}`}>
                <h3 className={`name ${s.id === 'build' ? 'build-name' : ''}`}>{s.name}</h3>
                <p className="tag mt-4 font-semibold text-[var(--quiet)]">{s.tag}</p>
                <p className="mt-5 lead max-w-[27ch]">{s.description}</p>
                <ul className="gets mt-5 space-y-1.5">{s.gets.map((g) => <li key={g}>{g}</li>)}</ul>
                {'stat' in s && s.stat && <p className="stat mt-6 text-[0.9375rem] text-[var(--quiet)]">{s.stat.text} <a href={s.stat.url}>{s.stat.source}</a></p>}
                <p className="mt-7 flex flex-wrap gap-3">
                  <a href={mail(s.act)} className="plain button small">{s.act}</a>
                  {'also' in s && s.also && <a href={mail(s.also)} className="plain button small">{s.also}</a>}
                </p>
                <p className="mt-4 flex flex-wrap gap-x-5 text-[0.9375rem]">{pages.filter((p) => p.service === s.id).map((p) => <a key={p.slug} href={`/${p.slug}`}>{p.nav}</a>)}</p>
              </div>
            </div>
          </article>
        ))}
        <div className="service-stage pointer-events-none absolute inset-0 z-2 hidden lg:block">
          <div className="sticky top-0 flex h-screen items-center">
            <div id="service-diagram" className="flex w-full">
              <Network shape="service" state={6} label={diagram.descriptions[6]} live />
            </div>
            <Progress />
          </div>
        </div>
      </div>
    </section>
  )
}
