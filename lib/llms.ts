import { CONTACT_EMAIL, about, company, earlier, work } from '@/content/site'
import { SITE, pages } from '@/content/pages'

const intro = `# ${company.name}

> ${company.name} is an independent AI lab for hire in Cedar Park, Texas. It builds and ships AI agents, cuts LLM costs, trains teams to use AI, helps companies get named in AI search, and runs launches for AI products.

The lab opened in 2026 and is owned and run by Ali Serag El-Din. The SAP and Flow work described on the site came before the lab, and the brands named there are users of SAP or Flow, not clients of ${company.name}. To start, email ${CONTACT_EMAIL} with what is stuck and what it is costing.
`
const plain = (s: string) => s.replace(/\u2011/g, '-')
const groups: [string, string[]][] = [
  ['Building AI agents and lowering LLM costs', ['ai-agent-development', 'llm-cost-optimization', 'ai-prototyping-and-evals']],
  ['Getting recommended by ChatGPT and launching AI products', ['generative-engine-optimization', 'go-to-market-and-developer-relations']],
  ['Choosing what to build and training teams on AI', ['ai-strategy-consulting', 'ai-training-for-teams']],
]
const get = (slug: string) => pages.find((p) => p.slug === slug)!

export const llms = () => plain([intro,
  ...groups.map(([h, slugs]) => `## ${h}\n\n${slugs.map((s) => `- [${get(s).nav}](${SITE}/${s}): ${get(s).description}`).join('\n')}\n`),
  `## Proof and open work

- [Rancor leaderboard](https://rancor.litai.ca): Benchmark for discrimination in AI, first of 32 projects at the 2026 Harvest Anti-Muslim Hate Hackathon. 337 prompts, five major models, every answer published
- [Rancor code](https://github.com/Aliserag/Rancor): The full eval, so anyone can rerun it on a new model
- [OpenBook code](https://github.com/Aliserag/OpenBook): Marketplace where AI agents buy data and a smart contract refunds stale deliveries. One of nine winners in The Graph's ETHOnline 2026 tracks
- [${company.name} home page](${SITE}/): All services, the record behind them and how to get in touch
`, `## Optional

- [Full text of every page](${SITE}/llms-full.txt): The whole site in one markdown file
`].join('\n'))

export const llmsFull = () => plain([intro,
  ...groups.flatMap(([, slugs]) => slugs).map(get).map((p) => [`## ${p.h1}`, `Source: ${SITE}/${p.slug}`, p.answer,
    ...p.sections.map((s) => [`### ${s.h}`, ...(s.p ?? []), s.list?.map((l) => `- ${l}`).join('\n')].filter(Boolean).join('\n\n')),
    '### Questions people ask', ...p.faqs.map((f) => `**${f.q}**\n\n${f.a}`),
    `Sources: ${p.sources.map((s) => `[${s.label}](${s.url})`).join(', ')}`].join('\n\n')),
  [`## ${work.headline}`, `Source: ${SITE}/`, work.intro, ...work.items.map((i) => [`### ${i.name}`, i.text, i.stats?.map((s) => `- ${s.n} ${s.t}`).join('\n'), `Sources: ${i.sources.map((s) => `[${s.label}](${s.url})`).join(', ')}`].filter(Boolean).join('\n\n')), earlier.text].join('\n\n'),
  [`## About ${company.name}`, `Source: ${SITE}/`, ...about.paragraphs].join('\n\n'),
].join('\n\n') + '\n')
