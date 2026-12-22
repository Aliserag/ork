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
    'Ork AI Labs finishes the AI product you’re stuck on, goes after the LLM bill and trains your team until they’re dangerous. It also fights to get your name into ChatGPT’s answers.',
  second: 'See what Ork does',
}

/** Customers and numbers of the companies the founder worked at. Not clients of Ork. */
export const reach = {
  line: 'Ork’s founder has worked inside the companies these names buy from and build on',
  names: ['Disney', 'Microsoft', 'NBA', 'BMW', 'Red Bull', 'NFL', 'Porsche', 'Ticketmaster', 'Nestlé'],
  stats: [
    { n: '40M+', t: 'accounts on Flow' },
    { n: '950M', t: 'transactions on Flow' },
    { n: '$1B+', t: 'in NBA Top Shot sales' },
    { n: '99 of 100', t: 'of the largest companies buy from SAP' },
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
        'Ork builds the small version first, on your real data, typos and all. You see what breaks before you pay for the big one.',
      gets: ['Working agents and R&D prototypes', 'New models pitted against the one you run today', 'A straight answer: ship it, fix it or kill it'],
      stat: { text: 'Only 28% of AI projects in IT operations fully met their ROI target.', source: 'Gartner, 2026', url: 'https://www.gartner.com/en/newsroom/press-releases/2026-04-07-gartner-says-artificial-intelligence-projects-in-infrastructure-and-operations-stall-ahead-of-meaningful-roi-returns' },
      act: 'Test my idea',
    },
    {
      id: 'build',
      name: 'Ship it',
      tag: 'AI products, agents and LLM bills',
      description:
        'The last 10 percent is the hard part. Ork gets into the code with your engineers and drags your product over the line. Then it goes after the LLM bill.',
      gets: ['AI features, agents and automations, live and in use', 'Your LLM bill split by feature and attacked, with quality tested before and after', 'A log of every run, so your engineers can check Ork’s work'],
      stat: { text: 'Anthropic’s own list prices: up to 90% off repeated input, 50% off batch jobs.', source: 'Anthropic docs', url: 'https://platform.claude.com/docs/en/build-with-claude/prompt-caching' },
      act: 'Get mine shipped',
      also: 'Cut my LLM bill',
    },
    {
      id: 'developer-relations',
      name: 'Get named by ChatGPT',
      tag: 'AI search (GEO) and developer relations',
      description:
        'Right now somebody is asking ChatGPT who to buy from. Ork asks the same questions until it’s clear why your rival wins. Then Ork rewrites the pages AI reads about you.',
      gets: ['A map of where AI names you and where it names a rival', 'Docs that people and their agents can both follow', 'Selling to developers? Tutorials and a community that keep them around'],
      stat: { text: 'When Google shows an AI Overview, clicks to websites drop 38%.', source: 'Search Engine Journal, 2026', url: 'https://www.searchenginejournal.com/ai-overviews-cut-organic-clicks-38-field-study-finds/573145/' },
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
        'You can build for a year and launch to eleven likes. Ork finds the people who need to hear about yours and brings partners with big mouths.',
      gets: ['A go-to-market plan you can start on Monday', 'Launches and developer campaigns, with partners on board', 'A scoreboard that counts active users, not signups'],
      stat: { text: 'At Flow, where the founder led developer relations, hackathons pulled in 15,000+ developers in 2023.', source: 'Flow', url: 'https://flow.com/post/celebrating-the-winners-of-the-flow-to-the-future-hackathon' },
      act: 'Plan my launch',
    },
  ],
}

export const steps = {
  headline: 'Start with the one that hurts.',
  items: [
    { name: 'Point', text: 'Tell Ork what’s stuck and what it’s costing you.' },
    { name: 'Hit', text: 'Ork goes at that and nothing else: on your data, in your code or beside your team.' },
    { name: 'Decide', text: 'You get something that works, or a straight answer on why it won’t. Then you say whether Ork stays.' },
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
  headline: 'Where the muscle comes from.',
  intro: 'Ork AI Labs opened in 2026. The numbers below come from what its founder, Ali Serag El-Din, worked on before that.',
  items: [
    {
      name: '99 of 100',
      text: 'of the world’s largest companies are SAP customers. Ork’s founder worked on the machine learning inside SAP Analytics Cloud. What SAP’s customers report from it:',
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
    {
      name: '40M+ accounts',
      text: 'on Flow, the network where he led developer relations and got developers building. The NBA, NFL, Disney and Ticketmaster all launched there.',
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
      name: 'Built to unlock $3B',
      text: 'in relief for small businesses. CovidImpact, the AI he founded in the first weeks of the pandemic, made IBM’s top three COVID-19 solutions in Call for Code and won its category at UNESCO’s CodeTheCurve.',
      pattern: 'pairs',
      sources: [
        { label: 'Call for Code', url: 'https://www.callforcode.org/call-for-code-announces-top-three-covid-19-solutions-headed-to-development-pipeline-at-ibm-think' },
        { label: 'UNESCO', url: 'https://www.unesco.org/en/articles/winners-codethecurve-global-hackathon-find-innovative-solutions-covid-19-crisis' },
      ],
    },
    {
      name: 'Headlines on three continents',
      text: 'CovidImpact made the news in Kazakhstan, India, Canada, the US and Europe.',
      pattern: 'shield',
      sources: [
        { label: 'Forbes Kazakhstan', url: 'https://forbes.kz/articles/kazahstantsyi_mogut_vyiigrat_200_tyis_ot_ibm' },
        { label: 'TechRepublic', url: 'https://www.techrepublic.com/article/ibm-highlights-three-call-for-code-global-challenge-responses-to-fight-covid-19/' },
        { label: 'The Next Web', url: 'https://thenextweb.com/neural/2020/05/07/ibms-call-for-code-showcases-promising-solutions-for-common-pandemic-problems/' },
        { label: 'Voice of America', url: 'https://learningenglish.voanews.com/a/hackathon-winners-provide-solutions-for-fighting-covid-19/5408592.html' },
        { label: 'The Economic Times', url: 'https://economictimes.indiatimes.com/tech/internet/covid-19-indian-team-among-3-chosen-for-ibms-call-for-code-challenge/articleshow/75573248.cms' },
        { label: 'BCBusiness', url: 'https://www.bcbusiness.ca/UBC-grads-create-app-for-small-businesses-struggling-during-COVID-19' },
      ],
    },
  ],
}

export const about = {
  headline: 'Who holds the leash.',
  paragraphs: [
    'Ali Serag El-Din owns and manages Ork AI Labs LLC, a Texas company. The fights above are his. He also feeds the ork.',
  ],
}

export const contact = { headline: 'What’s stuck?', line: 'Two lines will do.' }

/** What he yells when somebody keeps poking the same spot. */
export const shout = 'WAAAAGH!'

export const footer = '© 2026 Ork AI Labs LLC, a Texas limited liability company. Cedar Park, Texas.'

export const notFound = { line: 'No page here. Ork may have sat on it.', link: 'Go to the Ork AI Labs home page' }
