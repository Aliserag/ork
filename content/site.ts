// Every visible string on the site lives here.
export const CONTACT_EMAIL = 'warchief@orkconsulting.com'
export const mail = (subject: string) => `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`
export const MAILTO = mail('We’re stuck on something')

export const company = {
  name: 'Ork AI Labs',
  legalName: 'Ork AI Labs LLC',
}

export const meta = {
  title: 'Ork AI Labs | AI Agents, LLM Costs, Training and GEO',
  /** What people see when somebody shares the link. */
  share: 'Ork AI Labs | Less slop. More muscle.',
  description:
    'Ork AI Labs is an AI lab for hire in Texas. We ship AI agents, cut LLM bills, train teams and help companies get named by ChatGPT. Bring us a problem.',
  imageAlt: 'Ork AI Labs',
}

export const cta = 'Bring us a problem'
export const header = { skip: 'Skip to content', contact: cta }

export const hero = {
  headline: 'Less slop. More muscle.',
  paragraph:
    'We’re an AI lab for hire. We finish the AI product you’re stuck on, go after your LLM bill and train your team until they’re dangerous. We also fight to get your name into ChatGPT’s answers.',
  second: 'See what we do',
}

/** Customers and numbers of the companies the people here worked at. Not clients of the lab. */
export const reach = {
  line: 'Before the lab, we worked at SAP and Flow. These names use one or the other.',
  names: ['Disney', 'Microsoft', 'NBA', 'BMW', 'Red Bull', 'NFL', 'Porsche', 'Ticketmaster', 'Nestlé'],
  stats: [
    { n: '40M+', t: 'accounts on Flow' },
    { n: '950M', t: 'transactions on Flow' },
    { n: '$1B+', t: 'in NBA Top Shot sales' },
    { n: '99', t: 'of the world’s 100 largest companies buy from SAP' },
  ],
}

/** What brought the reader here, each tied to the service that answers it. */
export const pains = {
  headline: 'Sound familiar?',
  items: [
    { text: 'The AI pilot has been “almost ready” since spring.', to: 'build', answer: 'Ship it' },
    { text: 'Everyone has a license. Nobody uses it.', to: 'upskilling', answer: 'Make your team dangerous' },
    { text: 'The LLM bill doubled and finance has questions.', to: 'build', answer: 'Cut the bill' },
    { text: 'ChatGPT keeps recommending your competitor.', to: 'developer-relations', answer: 'Get named by ChatGPT' },
    { text: 'Your team’s emails have started to “delve”.', to: 'upskilling', answer: 'Kill the slop' },
    { text: 'The demo was magic until it met your data.', to: 'prototyping', answer: 'Prove it on your own data' },
    { text: 'Nobody remembers why half the roadmap is on the roadmap.', to: 'strategy', answer: 'Find the gap worth building' },
    { text: 'Traffic died the day after launch.', to: 'growth', answer: 'Launch it loud' },
  ],
}

/** Every service stands on its own ground, and the ork changes sides between them. */
export const SERVICE_GROUNDS = ['field', 'lichen', 'moss', 'field', 'green', 'lichen'] as const
export const services = {
  headline: 'Pick a weapon.',
  progress: (n: number, total: number) => `${n} of ${total}`,
  progressLabel: (n: number, total: number, name: string) => `Service ${n} of ${total}: ${name}`,
  items: [
    {
      id: 'strategy',
      name: 'Find the gap worth building',
      tag: 'AI strategy and product gaps',
      description:
        'Your customers keep asking for something nobody has put on the roadmap. We dig it out of the support queue, work out what it’s worth and draw the plan.',
      gets: ['Product gaps, ranked by what they’re worth', 'An architecture your engineers won’t curse later', 'A short list of what to stop doing'],
      stat: { text: '37% of companies say AI has added to profit. Last year it was about the same.', source: 'McKinsey, 2026', url: 'https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai' },
      act: 'Find my gap',
    },
    {
      id: 'prototyping',
      name: 'Prove it on your own data',
      tag: 'AI R&D and prototypes',
      description:
        'We build the small version first, on your real data, typos and all. You see what breaks before you pay for the big one.',
      gets: ['Working agents and R&D prototypes', 'New models pitted against the one you run today', 'A straight answer: ship it, fix it or kill it'],
      stat: { text: 'We build evals too. Ours took first of 32 at a 2026 hackathon.', source: 'See Rancor', url: 'https://rancor.litai.ca' },
      act: 'Test my idea',
    },
    {
      id: 'build',
      name: 'Ship it',
      tag: 'AI products, agents and LLM bills',
      description:
        'The last 10 percent is the hard part. We get into the code with your engineers and drag your product over the line. Then we go after the LLM bill.',
      gets: ['AI features, agents and automations, live and in use', 'Your LLM bill split by feature and attacked, with quality tested before and after', 'A log of every run, so your engineers can check our work'],
      stat: { text: 'Anthropic’s own list prices: up to 90% off repeated input, 50% off batch jobs.', source: 'Anthropic docs', url: 'https://platform.claude.com/docs/en/build-with-claude/prompt-caching' },
      act: 'Get mine shipped',
      also: 'Cut my LLM bill',
    },
    {
      id: 'developer-relations',
      name: 'Get named by ChatGPT',
      tag: 'AI search (GEO) and developer relations',
      description:
        'Right now somebody is asking ChatGPT who to buy from. We ask the same questions until it’s clear why your rival wins. Then we rewrite the pages AI reads about you.',
      gets: ['A map of where AI names you and where it names a rival', 'Docs that people and their agents can both follow', 'Selling to developers? Tutorials and a community that keep them around'],
      stat: { text: 'When Google shows an AI Overview, clicks to websites drop 38%.', source: 'Search Engine Journal, 2026', url: 'https://www.searchenginejournal.com/ai-overviews-cut-organic-clicks-38-field-study-finds/573145/' },
      act: 'See what AI says about me',
    },
    {
      id: 'upskilling',
      name: 'Make your team dangerous',
      tag: 'AI training and adoption',
      description:
        'You bought the licenses and everyone went back to copy and paste. We sit down beside them and do Tuesday’s work with AI, until they can smell slop before a customer does.',
      gets: ['Hands-on training for each role', 'House rules that keep the robot voice out of your writing', 'Usage by team, so you know where to help next'],
      stat: { text: 'Only 36% of workers feel properly trained to use AI.', source: 'BCG, 11,749 workers, 2026', url: 'https://web-assets.bcg.com/e7/c7/00d913744cccb1e4f65bbf54fe86/ai-at-work-slideshow-june-2026.pdf' },
      act: 'Train my team',
    },
    {
      id: 'growth',
      name: 'Launch it loud',
      tag: 'Go-to-market and growth',
      description:
        'You can build for a year and launch to eleven likes. We find the people who need to hear about yours and bring partners with big mouths.',
      gets: ['A go-to-market plan you can start on Monday', 'Launches and developer campaigns, with partners on board', 'A scoreboard that counts active users, not signups'],
      stat: { text: 'We led developer relations at Flow, where hackathons pulled in 15,000+ developers in 2023.', source: 'Flow', url: 'https://flow.com/post/celebrating-the-winners-of-the-flow-to-the-future-hackathon' },
      act: 'Plan my launch',
    },
  ],
}

export const steps = {
  headline: 'Start with the one that hurts.',
  items: [
    { name: 'Point', text: 'Tell us what’s stuck and what it’s costing you.' },
    { name: 'Hit', text: 'We go at that and nothing else: on your data, in your code or beside your team.' },
    { name: 'Decide', text: 'You get something that works, or a straight answer on why it won’t. Then you say whether we stay.' },
  ],
}

export const diagram = {
  labels: {
    platform: 'Platform',
    team: 'Core team',
    prototype: 'Prototype',
    shipped: 'Shipped feature',
    outside: 'Outside developer',
    partner: 'Partner',
    builder: 'Active builder',
  },
  descriptions: [
    'Diagram: a platform at the center, connected to its core team.',
    'A plan ring now surrounds the platform.',
    'Two prototypes appear beside the platform, not yet connected.',
    'The prototypes are now shipped features connected to the platform.',
    'A ring of outside developers and partners connects to the platform.',
    'The core team is highlighted, now trained to run the platform’s tools.',
    'More active builders join the ring around the platform.',
  ],
}

export type Pattern = 'streams' | 'shield' | 'pairs' | 'tables'

export const work: {
  headline: string
  intro: string
  items: { name: string; text: string; stats?: { n: string; t: string }[]; pattern: Pattern; sources: { label: string; url: string }[] }[]
} = {
  headline: 'Award‑winning AI R&D.',
  intro: 'Two AI wins in 2026, plus our earlier work at SAP and Flow, from before the lab opened.',
  items: [
    {
      name: '1st of 32',
      text: 'at the Harvest Anti-Muslim Hate Hackathon. Rancor is our eval and benchmark for discrimination in AI. It shows where five major models fail, and publishes every answer so you can check.',
      stats: [
        { n: '337', t: 'test prompts' },
        { n: '5', t: 'major AI models' },
        { n: '3,185', t: 'scored answers' },
      ],
      pattern: 'shield',
      sources: [
        { label: 'Rancor leaderboard', url: 'https://rancor.litai.ca' },
        { label: 'Rancor code', url: 'https://github.com/Aliserag/Rancor' },
      ],
    },
    {
      name: '1 of 9 winners',
      text: 'OpenBook is a marketplace built for AI agents, who pay for data in crypto. If the data is stale, a smart contract sends the money back. The Graph picked it from 354 entries in its ETHOnline 2026 tracks, and it made the finals too.',
      pattern: 'pairs',
      sources: [
        { label: 'The Graph, 2026', url: 'https://thegraph.com/blog/q3-2026-in-review/' },
        { label: 'OpenBook code', url: 'https://github.com/Aliserag/OpenBook' },
      ],
    },
    {
      name: '40M+ accounts',
      text: 'on Flow, the network where we led developer relations. The NBA, NFL, Disney and Ticketmaster all launched there.',
      stats: [
        { n: '950M', t: 'transactions by early 2026' },
        { n: '$1B+', t: 'in NBA Top Shot sales' },
        { n: '15,000+', t: 'hackathon developers in 2023' },
      ],
      pattern: 'tables',
      sources: [
        { label: 'Flow, 2026', url: 'https://www.globenewswire.com/news-release/2026/02/05/3232929/0/en/flow-network-surpasses-40-million-users-and-950-million-transactions-on-flow-blockchain-demonstrating-unmatched-consumer-adoption-and-network-resilience.html' },
        { label: 'Top Shot at $1B', url: 'https://frontofficesports.com/nba-top-shot-reaches-1b-in-sales-amid-nft-market-downturn' },
      ],
    },
    {
      name: '99 of 100',
      text: 'of the world’s largest companies are SAP customers. We worked on the machine learning inside SAP Analytics Cloud. What SAP’s customers report from it:',
      stats: [
        { n: '25 to 5', t: 'days to forecast sales' },
        { n: '90%', t: 'less time on reports' },
        { n: '3,000', t: 'users at one carmaker' },
      ],
      pattern: 'streams',
      sources: [
        { label: 'SAP', url: 'https://www.sap.com/about/company/corporate-factsheet.html' },
        { label: 'Graphic Packaging', url: 'https://blogs.sap.com/2019/06/04/drastically-reduce-sales-forecasting-time-by-over-5x-using-sap-analytics-cloud/' },
        { label: 'Comfama', url: 'https://www.sap.com/asset/dynamic/2023/11/fe211623-9b7e-0010-bca6-c68f7e60039b.html' },
        { label: 'Porsche', url: 'https://www.sap.com/canada/about/customer-stories/porsche.html' },
      ],
    },
  ],
}

export const about = {
  headline: 'Who holds the leash.',
  paragraphs: [
    'Ork AI Labs is an independent AI lab in Cedar Park, Texas. Ali Serag El‑Din owns it, runs it and feeds the ork.',
  ],
}

/** One older win, kept to a line. */
export const earlier = {
  text: 'Before the lab, in 2020, Ali started CovidImpact, AI built to unlock $3B in relief for small businesses. It made the top three COVID‑19 solutions in IBM’s Call for Code.',
  sources: [
    { label: 'Call for Code', url: 'https://www.callforcode.org/call-for-code-announces-top-three-covid-19-solutions-headed-to-development-pipeline-at-ibm-think' },
    { label: 'Forbes Kazakhstan', url: 'https://forbes.kz/articles/kazahstantsyi_mogut_vyiigrat_200_tyis_ot_ibm' },
    { label: 'TechRepublic', url: 'https://www.techrepublic.com/article/ibm-highlights-three-call-for-code-global-challenge-responses-to-fight-covid-19/' },
  ],
}

export const contact = { headline: 'What’s stuck?', line: 'Two lines will do.' }

/** What he yells when somebody keeps poking the same spot. */
export const shout = 'WAAAAGH!'

export const footer = '© 2026 Ork AI Labs LLC, a Texas limited liability company. Cedar Park, Texas.'

export const footerNav = 'Services in detail'

export const notFound = { line: 'No page here. The ork may have sat on it.', link: 'Go to the Ork AI Labs home page' }
