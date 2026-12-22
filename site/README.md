# Ork AI Labs

One-page site. Next.js static export, TypeScript, Tailwind CSS v4.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Local development |
| `npm run build` | Production build into `out/`. Fails while `CONTACT_EMAIL` is a placeholder |
| `npm run preview` | Builds and serves with the placeholder allowed |
| `npm run check` | Acceptance checks against a served build (`URL`, default `http://localhost:4100`). Needs Playwright |

## Where things are

- `content/site.ts`: every visible string.
- `lib/network.ts`: the shape the cells take in each section. Pure, used by server and browser.
- `lib/engine.ts`: canvas physics, input and drawing.
- `public/ork/` and `lib/ork.ts`: the ork's painted parts (skull, jaw, eyes, roar) and how they fit together.
- `lib/mark.ts`, `lib/teeth.ts`: the logo and the torn section edges.
- `components/Network.tsx`: the server-drawn version, shown without JavaScript.

Motion stops when nothing is happening. With reduced motion on, shapes change instantly and nothing moves by itself.
