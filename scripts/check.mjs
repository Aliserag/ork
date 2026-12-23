// Acceptance checks against a served build: URL=http://localhost:4100 npm run check
// BANNED can add comma separated words that must not be written down in this repo.
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')
const url = process.env.URL ?? 'http://localhost:4100'
const browser = await chromium.launch()
const fails = []
const test = async (name, run, options = {}) => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, ...options })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  try {
    await page.goto(url)
    if (options.javaScriptEnabled !== false) await page.waitForSelector('.net-live')
    const bad = await run(page)
    if (bad || errors.length) throw new Error([bad, ...errors].filter(Boolean).join('; '))
    console.log('pass', name)
  } catch (e) { fails.push(name); console.log('FAIL', name, '-', e.message.split('\n')[0]) }
  await page.close()
}
const still = { reducedMotion: 'reduce' }
const ink = (page) => page.evaluate(() => document.querySelector('canvas').toDataURL())

await Promise.all([
  // The contact address itself is exempt.
  test('no banned words', async (page) => {
    const text = await page.evaluate(() => { document.querySelectorAll('script, a[href^="mailto:"]').forEach((s) => s.remove()); return document.body.textContent + ' ' + document.title + [...document.querySelectorAll('[aria-label]')].map((e) => ' ' + e.ariaLabel) })
    // Words that read as slop. Pass anything else to avoid through BANNED.
    const loose = ['—', '–', '[verify', 'transformation', 'unlock the', 'leverage', 'seamless', 'cutting-edge', 'empower', 'end-to-end', 'solutions that', 'world-class']
    const words = process.env.BANNED?.split(',') ?? []
    return [...loose.filter((w) => text.toLowerCase().includes(w)), ...words.filter((w) => new RegExp(`\\b${w}\\b`, 'i').test(text))].join(', ')
  }),
  ...[320, 360, 768, 1280, 1920].map((width) => test(`no sideways scroll at ${width}`, async (page) => {
    const w = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    return w > 0 && `${w}px too wide`
  }, { viewport: { width, height: 800 } })),
  test('without JavaScript: hero state 0, services state 6', async (page) => {
    const hero = await page.locator('[data-net=hero] svg').isVisible()
    const last = await page.locator('#service-diagram').innerText()
    const builder = await page.locator('#service-diagram text', { hasText: 'Active builder' }).count()
    return (!hero || !builder) && `hero ${hero}, builder ${builder}, ${last}`
  }, { javaScriptEnabled: false }),
  test('reduced motion: changes are instant', async (page) => {
    await page.evaluate(() => document.querySelector('#build').scrollIntoView({ block: 'center' }))
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(1000)
    const a = await ink(page)
    await page.waitForTimeout(500)
    return a !== (await ink(page)) && 'still moving'
  }, still),
  // The ork never stops breathing, so this looks at a section he is not in.
  test('motion comes to rest', async (page) => {
    await page.locator('[data-net=streams]').evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await page.waitForTimeout(1500)
    await page.mouse.click(700, 450)
    await page.mouse.move(700, 5)
    await page.waitForTimeout(8000)
    const a = await ink(page)
    await page.waitForTimeout(400)
    return a !== (await ink(page)) && 'never settles'
  }),
  test('the ork breathes at rest', async (page) => {
    await page.waitForTimeout(6000)
    const a = await ink(page)
    await page.waitForTimeout(700)
    return a === (await ink(page)) && 'he is holding his breath'
  }),
  test('a cell can be dragged and springs back', async (page) => {
    await page.waitForTimeout(3500)
    const box = await page.locator('[data-net=hero]').boundingBox()
    const s = Math.min(box.width, box.height) / 600
    const px = box.x + box.width / 2, py = box.y + box.height / 2 + 90 * s
    await page.mouse.move(px, py)
    await page.mouse.down()
    if (!(await page.evaluate(() => document.documentElement.classList.contains('net-held')))) return 'not grabbed'
    const seen = () => page.evaluate(([x, y]) => { const c = document.querySelector('canvas'), b = c.getBoundingClientRect(), k = c.width / b.width; return c.getContext('2d').getImageData((x - b.x) * k, (y - b.y) * k, 1, 1).data[3] }, [px - 160, py + 60])
    await page.mouse.move(px - 160, py + 60, { steps: 12 })
    await page.waitForTimeout(100)
    if ((await seen()) < 200) return 'cell did not follow'
    await page.mouse.up()
    return (await page.evaluate(() => document.documentElement.classList.contains('net-held'))) && 'still held'
  }),
  test('five quick clicks in one spot make him yell, four do not', async (page) => {
    await page.waitForTimeout(1500)
    for (let i = 0; i < 4; i++) await page.mouse.click(640 + i * 3, 700)
    if (await page.locator('.waaagh').count()) return 'too early'
    await page.mouse.click(646, 702)
    if (!(await page.locator('.waaagh').count())) return 'silent'
    await page.waitForTimeout(2300)
    return (await page.locator('.waaagh').count()) > 0 && 'never leaves'
  }),
  test('service buttons stay reachable in a short laptop window', async (page) => {
    for (const h of [600, 650, 768]) {
      await page.setViewportSize({ width: 1366, height: h })
      for (const id of ['strategy', 'prototyping', 'build', 'developer-relations', 'upskilling', 'growth']) {
        await page.locator(`#${id} .button`).last().evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }))
        await page.waitForTimeout(250)
        const ok = await page.locator(`#${id} .button`).last().evaluate((e) => { const q = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2)) })
        if (!ok) return `${id} at ${h}`
      }
    }
  }),
  test('keyboard reaches every link with a visible ring', async (page) => {
    const total = await page.locator('a').count()
    const seen = new Set()
    for (let i = 0; i < total; i++) {
      await page.keyboard.press('Tab')
      const at = await page.evaluate(() => { const e = document.activeElement; return [[...document.querySelectorAll('a')].indexOf(e) + ' ' + e.textContent, getComputedStyle(e).outlineWidth] })
      if (at[1] !== '2px') return `no ring on ${at[0]}`
      seen.add(at[0])
    }
    return seen.size !== total && `${seen.size} of ${total}`
  }),
  ...[1440, 390].map((width) => test(`contact address is on top of the network at ${width}`, async (page) => {
    const mail = page.locator('#contact a')
    await mail.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await page.waitForTimeout(500)
    const clip = await mail.boundingBox()
    const a = await page.screenshot({ clip })
    await mail.evaluate((e) => (e.style.visibility = 'hidden'))
    return a.equals(await page.screenshot({ clip })) && 'covered'
  }, { ...still, viewport: { width, height: 900 } })),
  test('progress links stay on screen at 1280', async (page) => {
    await page.locator('#build').evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }))
    const b = await page.locator('nav ol').boundingBox()
    return b.x + b.width > 1280 && 'clipped'
  }, { viewport: { width: 1280, height: 720 } }),
  test('progress follows the service in view', async (page) => {
    for (const [i, id] of ['strategy', 'prototyping', 'build', 'developer-relations', 'upskilling', 'growth'].entries()) {
      await page.locator(`nav a[href="#${id}"]`).evaluate((a) => a.click())
      const want = `${i + 1} of 6`
      const ok = await page.waitForFunction((w) => document.querySelector('[aria-current=step]')?.innerText === w, want, { timeout: 4000 }).catch(() => null)
      if (!ok) return `${id} shows ${await page.locator('[aria-current=step]').innerText()}`
    }
  }),
])
await browser.close()
process.exit(fails.length ? 1 : 0)
