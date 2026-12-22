import { diagram, services } from '@/content/site'
import { Network } from './Network'
import { Progress } from './Progress'

const total = services.items.length

export function Services() {
  return (
    <section data-ground="field" aria-labelledby="services-title" className="pt-24 lg:pt-32">
      <div className="wrap">
        <h2 id="services-title" className="section-title over max-w-[20ch]">{services.headline}</h2>
        <div className="lg:grid lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            {services.items.map((s, i) => (
              <article key={s.id} id={s.id} className={`flex flex-col justify-center py-10 lg:py-0 ${i ? 'lg:min-h-[70vh]' : 'lg:min-h-[66vh]'} ${i === total - 1 ? 'lg:mb-[12vh]' : ''}`}>
                <Network shape="service" state={i + 1} className="mx-auto mb-10 aspect-square w-full max-w-[340px] md:max-w-[560px] lg:hidden" label={diagram.descriptions[i + 1]} />
                <div className="over">
                  <h3 className="name">{s.name}</h3>
                  <p className="mt-5 lead">{s.description}</p>
                  <p className="mt-5 text-[var(--quiet)]"><strong className="font-semibold">{services.aimLabel}</strong> {s.aim}</p>
                </div>
              </article>
            ))}
          </div>
          <div className="hidden lg:col-span-7 lg:block">
            <div className="sticky top-0 z-2 flex h-screen items-center">
              <div id="service-diagram" className="-ml-6 flex min-w-0 flex-1 max-[1339px]:mr-14">
                <Network shape="service" state={6} className="aspect-square max-h-[90vh] flex-1" label={diagram.descriptions[6]} live />
              </div>
              <Progress />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
