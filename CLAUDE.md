# Working on this repo

## How Ali wants you to work
- Do things yourself instead of handing them over. Before giving Ali a manual step, check for a way to do it: connectors (including ones that are installed but need signing in again), the Vercel and GitHub tools, an API, or a direct test.
- If a step truly needs Ali (a sign-in, a password, a payment), ask for that one thing only, then do the rest.
- Make sensible choices and say what you chose. Don't ask about details you can decide or look up.
- This doesn't replace approval for spending money, deleting things, or contacting people.

## Copy
- The lab says "we" and speaks to "you". Never write "founder". No em or en dashes.
- Work from before the lab stays labelled that way. Names on the site are SAP or Flow users, not clients.
- Every number needs a source link. Don't invent clients, results or guarantees.

## Shipping
- All text lives in `content/site.ts` and `content/pages.ts`. `llms.txt`, the sitemap and structured data are generated from them.
- Before publishing, serve `out/` on port 4100 and run `npm run check` and `npm run check:seo`.
- `main` deploys to www.orkconsulting.com through Vercel, with Cloudflare in front.
- This repo is public. Keep private matters out of it.
