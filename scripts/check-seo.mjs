// Reads every page in the sitemap the way a crawler does, without running any script.
const url = process.env.URL ?? 'http://localhost:4100'
const site = 'https://www.orkconsulting.com'
const get = async (p) => { const r = await fetch(url + p); return { status: r.status, type: r.headers.get('content-type') ?? '', body: await r.text() } }
const fails = []
const ok = (name, bad) => { if (bad) fails.push(name); console.log(bad ? 'FAIL' : 'pass', name, bad || '') }
const pick = (h, re) => h.match(re)?.[1]?.replace(/&amp;/g, '&').replace(/&#x27;/g, "'")
const words = (h) => h.replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&\w+;/g, ' ').split(/\s+/).filter((w) => /\w/.test(w)).length

const map = await get('/sitemap.xml')
const paths = [...map.body.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].replace(site, '') || '/')
ok('sitemap lists every page', paths.length < 8 && `${paths.length}`)
const robots = await get('/robots.txt')
ok('robots welcomes search bots and names the sitemap', (!robots.body.includes(`Sitemap: ${site}/sitemap.xml`) || /Disallow: \//.test(robots.body)) && 'missing')
const titles = new Set(), descriptions = new Set(), linked = new Set()
for (const p of paths) {
  const { status, body: h } = await get(p)
  const title = pick(h, /<title>(.*?)<\/title>/), d = pick(h, /<meta name="description" content="(.*?)"/), canon = pick(h, /<link rel="canonical" href="(.*?)"/)
  const image = pick(h, /property="og:image" content="(.*?)"/)
  const bad = []
  if (status !== 200) bad.push(status)
  if (!title || title.length > 62 || titles.has(title)) bad.push(`title ${title?.length}`)
  if (!d || d.length < 70 || d.length > 160 || descriptions.has(d)) bad.push(`description ${d?.length}`)
  if (canon?.replace(/\/$/, '') !== (site + p).replace(/\/$/, '')) bad.push(`canonical ${canon}`)
  if ((h.match(/<h1[ >]/g) ?? []).length !== 1) bad.push('h1 count')
  if (!image?.startsWith(site)) bad.push(`share image ${image}`)
  if (/name="robots" content="[^"]*noindex/.test(h)) bad.push('noindex')
  if (words(h) < 350) bad.push(`only ${words(h)} words`)
  try { const types = [...h.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].flatMap((m) => JSON.parse(m[1])['@graph'].map((g) => String(g['@type']))); for (const t of p === '/' ? ['WebSite', 'Organization'] : ['Service', 'BreadcrumbList', 'WebSite']) if (!types.some((x) => x.includes(t))) bad.push(`no ${t}`) } catch (e) { bad.push(`json-ld ${e.message}`) }
  for (const [, l] of h.matchAll(/<a[^>]* href="(\/[a-z-]+)"/g)) linked.add(l)
  titles.add(title); descriptions.add(d)
  ok(`${p} (${words(h)} words, title ${title?.length}, description ${d?.length})`, bad.join(', '))
}
ok('every page is linked from another', paths.filter((p) => p !== '/' && !linked.has(p)).join(', '))
for (const l of linked) if ((await get(l)).status !== 200) ok(`link ${l}`, 'broken')
for (const f of ['/llms.txt', '/llms-full.txt']) {
  const r = await get(f)
  const dead = []
  for (const [, l] of r.body.matchAll(/\]\((https:\/\/www\.orkconsulting\.com[^)]*)\)/g)) if ((await get(l.replace(site, '') || '/')).status !== 200) dead.push(l)
  ok(`${f} (${r.body.length} characters)`, (r.status !== 200 || !r.body.startsWith('# Ork AI Labs\n\n> ') || !r.type.startsWith('text/') || dead.length) && `${r.status} ${r.type} ${dead}`)
}
for (const f of ['/favicon.ico', '/logo.png']) ok(f, (await get(f)).status !== 200 && 'missing')
ok('missing pages answer 404', (await get('/no-such-page')).status !== 404 && 'soft 404')
process.exit(fails.length ? 1 : 0)
