// A production build must not ship with a placeholder address.
import { readFileSync } from 'node:fs'
const src = readFileSync(new URL('../content/site.ts', import.meta.url), 'utf8')
const email = src.match(/CONTACT_EMAIL = '([^']*)'/)?.[1] ?? ''
if (!/^[^\s@[\]]+@[^\s@[\]]+\.[a-z]{2,}$/i.test(email)) {
  if (process.env.ORK_PREVIEW) console.warn(`Preview build: CONTACT_EMAIL is still "${email}"`)
  else {
    console.error(`CONTACT_EMAIL in content/site.ts is not a real address: "${email}"`)
    process.exit(1)
  }
}
