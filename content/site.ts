// Every visible string on the site lives here.
export const CONTACT_EMAIL = 'warchief@orkconsulting.com'
export const mail = (subject: string) => `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`
export const MAILTO = mail('We’re stuck on something')

export const company = {
  name: 'Ork AI Labs',
  legalName: 'Ork AI Labs LLC',
}

export const meta = {
  title: 'Ork AI Labs | Less slop. More muscle.',
  description:
    'Stuck AI product? Untrained team? Missing from ChatGPT’s answers? Bring Ork a problem. AI agents, R&D, LLM costs, team training, AI search and go-to-market.',
}

export const cta = 'Bring Ork a problem'
export const header = { skip: 'Skip to content', contact: cta }

export const hero = {
  headline: 'Less slop. More muscle.',
  paragraph:
    'Ork AI Labs finishes the AI product you’re stuck on, goes after the LLM bill and trains your team until they’re dangerous. Next job: getting ChatGPT to say your name.',
  second: 'See what Ork does',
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
    { text: 'Half the roadmap is a guess with a due date.', to: 'strategy', answer: 'Find the gap worth building' },
    { text: 'Launch day came and went, and so did the traffic.', to: 'growth', answer: 'Launch it loud' },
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
        'Your customers keep asking for something nobody has put on the roadmap. Ork digs it out of the support queue, works out what it’s worth and draws the plan.',
      gets: ['Product gaps, ranked by what they’re worth', 'An architecture your engineers won’t curse later', 'A short list of what to stop doing'],
      stat: { text: '37% of companies say AI has added to profit. Last year it was about the same.', source: 'McKinsey, 2026', url: 'https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai' },
      act: 'Find my gap',
    },
    {
      id: 'prototyping',
      name: 'Prove it on your own data',
      tag: 'AI R&D and prototypes',
      description:
        'Every demo works on clean data. Ork builds on yours, typos and all, so you see what breaks before you pay for the big version.',
      gets: ['Working agents and R&D prototypes', 'New models fought against the one you run today', 'A straight answer: ship it, fix it or kill it'],
      stat: { text: 'Only 28% of AI projects in IT operations fully met their ROI target.', source: 'Gartner, 2026', url: 'https://www.gartner.com/en/newsroom/press-releases/2026-04-07-gartner-says-artificial-intelligence-projects-in-infrastructure-and-operations-stall-ahead-of-meaningful-roi-returns' },
      act: 'Test my idea',
    },
    {
      id: 'build',
      name: 'Ship it',
      tag: 'AI products, agents and LLM bills',
      description:
        'The last 10 percent is where AI products go to die. Ork gets in the code with your engineers, so you can stop demoing it and start selling it. The LLM bill is next.',
      gets: ['Agents, automations and AI features in production', 'Your LLM bill split by feature and attacked, with quality tested before and after', 'A log of every run, so your engineers can check Ork’s work'],
      stat: { text: 'Anthropic’s own list prices: up to 90% off repeated input, 50% off batch jobs.', source: 'Anthropic docs', url: 'https://platform.claude.com/docs/en/build-with-claude/prompt-caching' },
      act: 'Get mine shipped',
      also: 'Cut my LLM bill',
    },
    {
      id: 'developer-relations',
      name: 'Get named by ChatGPT',
      tag: 'AI search (GEO) and developer relations',
      description:
        'Right now somebody is asking ChatGPT who to buy from. Ork asks the same questions until it’s clear why your rival wins. Then the pages AI reads about you get rewritten.',
      gets: ['A map of where AI names you and where it names a rival', 'Docs that people and their agents can both follow', 'Selling to developers? Tutorials and a community that keep them around'],
      stat: { text: 'When an AI Overview shows up, clicks to websites drop 38%.', source: 'Search Engine Journal, 2026', url: 'https://www.searchenginejournal.com/ai-overviews-cut-organic-clicks-38-field-study-finds/573145/' },
      act: 'See what AI says about me',
    },
    {
      id: 'upskilling',
      name: 'Make your team dangerous',
      tag: 'AI training and adoption',
      description:
        'You bought the licenses and everyone went back to copy and paste. Ork sits down beside them and does Tuesday’s work with AI, until they can smell slop before a customer does.',
      gets: ['Hands-on training for each role', 'House rules that keep the robot voice out of your writing', 'Usage by team, so you know where to help next'],
      stat: { text: 'Only 36% of workers feel properly trained to use AI.', source: 'BCG, 11,749 workers, 2026', url: 'https://web-assets.bcg.com/e7/c7/00d913744cccb1e4f65bbf54fe86/ai-at-work-slideshow-june-2026.pdf' },
      act: 'Train my team',
    },
    {
      id: 'growth',
      name: 'Launch it loud',
      tag: 'Go-to-market and growth',
      description:
        'A quiet launch is an expensive secret. Ork finds the people who need to hear yours and brings partners with big mouths.',
      gets: ['A go-to-market plan you can start on Monday', 'Launches and developer campaigns, with partners on board', 'A scoreboard of active users, because signups lie'],
      stat: { text: 'At Flow, where the founder led developer relations, hackathons pulled in 15,000+ developers in 2023.', source: 'Flow', url: 'https://flow.com/post/celebrating-the-winners-of-the-flow-to-the-future-hackathon' },
      act: 'Plan my launch',
    },
  ],
}

export const steps = {
  headline: 'Start with the one that hurts.',
  items: [
    { name: 'Point', text: 'Tell Ork the one problem that hurts most.' },
    { name: 'Hit', text: 'One target, one big hammer. Ork works on your data, in your code or beside your team.' },
    { name: 'Decide', text: 'You get a build to break, a bill to compare or a team to watch work. Then you say whether Ork stays.' },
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
  headline: 'This ork has seen bigger fights.',
  intro: 'Founder Ali Serag El-Din’s record, from before he opened Ork AI Labs in 2026.',
  items: [
    {
      name: 'Forged at SAP',
      text: 'Ali worked on the machine learning inside SAP Analytics Cloud, the platform Microsoft, BMW and Porsche use, and built demos for enterprise names like Red Bull. SAP’s customers report:',
      stats: [
        { n: '25 to 5', t: 'days to forecast sales, Graphic Packaging' },
        { n: '90%', t: 'less time on reports, Comfama' },
        { n: '3,000', t: 'people using it at Porsche' },
      ],
      pattern: 'streams',
      sources: [
        { label: 'Graphic Packaging', url: 'https://blogs.sap.com/2019/06/04/drastically-reduce-sales-forecasting-time-by-over-5x-using-sap-analytics-cloud/' },
        { label: 'Comfama', url: 'https://www.sap.com/asset/dynamic/2023/11/fe211623-9b7e-0010-bca6-c68f7e60039b.html' },
        { label: 'Porsche', url: 'https://news.sap.com/romania/2022/05/porsche-accelereaza-eficienta-cu-ajutorul-sap/' },
        { label: 'Microsoft and BMW', url: 'https://news.sap.com/2025/12/sap-a-leader-gartner-magic-quadrant-financial-planning-software/' },
      ],
    },
    {
      name: 'Loud at Flow',
      text: 'The NBA, NFL, Disney and Ticketmaster all launched on Flow. Ali led developer relations for the network, which meant teaching developers new tech and getting them to build with it.',
      stats: [
        { n: '40M+', t: 'accounts on the network' },
        { n: '950M', t: 'transactions by early 2026' },
        { n: '$1B+', t: 'in NBA Top Shot sales' },
      ],
      pattern: 'tables',
      sources: [
        { label: 'Flow, 2026', url: 'https://www.globenewswire.com/news-release/2026/02/05/3232929/0/en/flow-network-surpasses-40-million-users-and-950-million-transactions-on-flow-blockchain-demonstrating-unmatched-consumer-adoption-and-network-resilience.html' },
        { label: 'Top Shot at $1B', url: 'https://frontofficesports.com/nba-top-shot-reaches-1b-in-sales-amid-nft-market-downturn' },
      ],
    },
    {
      name: 'Top 3 at IBM',
      text: 'CovidImpact was AI built to unlock $3B in relief for small businesses, founded by Ali in the first weeks of the pandemic. IBM’s Call for Code named it a top-three COVID-19 solution in May 2020. It won its category at UNESCO’s CodeTheCurve.',
      pattern: 'pairs',
      sources: [
        { label: 'Forbes Kazakhstan', url: 'https://forbes.kz/articles/kazahstantsyi_mogut_vyiigrat_200_tyis_ot_ibm' },
        { label: 'TechRepublic', url: 'https://www.techrepublic.com/article/ibm-highlights-three-call-for-code-global-challenge-responses-to-fight-covid-19/' },
        { label: 'The Next Web', url: 'https://thenextweb.com/neural/2020/05/07/ibms-call-for-code-showcases-promising-solutions-for-common-pandemic-problems/' },
        { label: 'Call for Code', url: 'https://www.callforcode.org/call-for-code-announces-top-three-covid-19-solutions-headed-to-development-pipeline-at-ibm-think' },
        { label: 'UNESCO', url: 'https://www.unesco.org/en/articles/winners-codethecurve-global-hackathon-find-innovative-solutions-covid-19-crisis' },
      ],
    },
    {
      name: 'Trained to spot hate',
      text: 'Hate speech hides in slang, jokes and code words. WeShield (formerly Hate Shield) is AI built to catch it, and disinformation too. Ali was its technical architect.',
      pattern: 'shield',
      sources: [],
    },
  ],
}

export const about = {
  headline: 'Who holds the leash.',
  paragraphs: [
    'Ali Serag El-Din owns and manages Ork AI Labs LLC, a Texas company. He was in every fight above. The ork just does the shouting.',
  ],
}

export const contact = { headline: 'What’s stuck?', line: 'Two lines will do: what’s broken and what it costs you.' }

/** What he yells when somebody keeps poking the same spot. */
export const shout = 'WAAAAGH!'

export const footer = '© 2026 Ork AI Labs LLC, a Texas limited liability company. Cedar Park, Texas.'

export const notFound = { line: 'No page here. Ork may have sat on it.', link: 'Go to the Ork AI Labs home page' }
