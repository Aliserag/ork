// Every visible string on the site lives here.
export const CONTACT_EMAIL = 'warchief@orkconsulting.com'

export const company = {
  name: 'Ork AI Labs',
  legalName: 'Ork AI Labs LLC',
}

export const meta = {
  title: 'Ork AI Labs | AI and blockchain platforms and developer relations',
  description:
    'Ork AI Labs LLC designs and builds AI and blockchain software platforms and runs the developer relations for them. Cedar Park, Texas.',
}

export const header = { skip: 'Skip to content', contact: 'Contact' }

export const hero = {
  headline: 'AI and blockchain platforms, built to be built on.',
  paragraph:
    'Ork AI Labs designs and builds the platform and runs its developer relations: education, docs, onboarding, support and partnerships. One company does both, so the docs are written alongside the product.',
  status: 'Ork AI Labs LLC, Cedar Park, Texas. Founded in 2026.',
}

/** Every service stands on its own ground, and the ork changes sides between them. */
export const SERVICE_GROUNDS = ['field', 'lichen', 'moss', 'field', 'green', 'lichen'] as const
export const services = {
  headline: 'What Ork AI Labs does, in the order a platform needs it.',
  aimLabel: 'Aim:',
  progress: (n: number, total: number) => `${n} of ${total}`,
  progressLabel: (n: number, total: number, name: string) => `Service ${n} of ${total}: ${name}`,
  items: [
    {
      id: 'strategy',
      name: 'Product strategy and architecture',
      description:
        'Set product strategy and the roadmap, design the platform architecture, and drive products from idea to launch.',
      aim: 'The first release is small, and other teams can extend its architecture without a rewrite.',
    },
    {
      id: 'prototyping',
      name: 'Emerging technology prototyping',
      description:
        'Research and prototype emerging AI technologies, such as AI agents and new models, and lead the adoption of those that fit.',
      aim: 'Models and agent tools are tested in a working prototype, on real data, before anyone commits to them.',
    },
    {
      id: 'build',
      name: 'Build',
      description: 'Design and build AI tools, prototypes, data systems and automated workflows.',
      aim: 'Every automated workflow logs what it did, so engineers can check its work.',
    },
    {
      id: 'developer-relations',
      name: 'Developer relations',
      description:
        'Lead developer relations: developer education, documentation, onboarding and support, and partnerships with the developers and organizations that build on the platform.',
      aim: 'Outside developers get from the docs to a working integration without waiting on the core team.',
    },
    {
      id: 'upskilling',
      name: 'Upskilling',
      description: 'Upskill teams and developers on AI workflows, tools and best practices.',
      aim: 'After training, the team runs and changes the AI tools itself.',
    },
    {
      id: 'growth',
      name: 'Growth and go-to-market',
      description: 'Define and run growth and go-to-market strategy and tactics for the platform.',
      aim: 'Growth is measured in integrations shipped and active builders each month.',
    },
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
  items: { name: string; text: string; pattern: Pattern; sources: { label: string; url: string }[] }[]
} = {
  headline: 'Ali’s work before Ork AI Labs',
  intro:
    'Ali Serag El-Din owns and manages Ork AI Labs, formed in 2026. The work below is his, done before the company existed.',
  items: [
    {
      name: 'Flow',
      text: 'Developer Relations Lead for the Flow blockchain at Flow Foundation, responsible for documentation, developer tools, education and hackathons.',
      pattern: 'streams',
      sources: [],
    },
    {
      name: 'WeShield',
      text: 'Technical architect of WeShield (formerly Hate Shield), an AI system that detects online hate speech and disinformation.',
      pattern: 'shield',
      sources: [],
    },
    {
      name: 'CovidImpact',
      text: 'Founded CovidImpact, an AI platform that matched small businesses with COVID-19 relief programs. IBM’s 2020 Call for Code named it one of three top solutions in its COVID-19 track, and UNESCO named it a category winner in its CodeTheCurve hackathon.',
      pattern: 'pairs',
      sources: [
        {
          label: 'Source: Call for Code',
          url: 'https://www.callforcode.org/call-for-code-announces-top-three-covid-19-solutions-headed-to-development-pipeline-at-ibm-think',
        },
        {
          label: 'Source: IBM post on CodeTheCurve',
          url: 'https://community.ibm.com/community/user/ibmz-and-linuxone/blogs/melissa-sassi1/2020/05/01/codethecurve-winners-announced',
        },
      ],
    },
    {
      name: 'Hackathons',
      text: 'Judge or mentor at developer hackathons, including three in 2025: ETHDenver, Protocol Labs’ PL Genesis and ETHGlobal’s Agentic Ethereum.',
      pattern: 'tables',
      sources: [],
    },
  ],
}

export const about = {
  headline: 'Ali Serag El-Din',
  paragraphs: [
    'Ali Serag El-Din is a software engineer and product builder. He was Developer Relations Lead for the Flow blockchain, founded CovidImpact and was technical architect of WeShield.',
    'He owns and manages Ork AI Labs LLC, a Texas company that builds AI and blockchain software platforms and the developer communities around them.',
  ],
}

export const contact = { headline: 'Contact', line: 'General inquiries:' }

export const footer = '© 2026 Ork AI Labs LLC, a Texas limited liability company. Cedar Park, Texas.'

export const notFound = { line: 'No orks here. This page does not exist.', link: 'Go to the Ork AI Labs home page' }
