// Every visible string on the site lives here.
export const CONTACT_EMAIL = 'warchief@orkconsulting.com'

export const company = {
  name: 'Ork AI Labs',
  legalName: 'Ork AI Labs LLC',
}

export const meta = {
  title: 'Ork AI Labs | AI and blockchain platforms and developer relations, Cedar Park, Texas',
  description:
    'Ork AI Labs LLC designs and builds AI and blockchain software platforms and runs the developer relations for them. Cedar Park, Texas.',
}

export const header = { skip: 'Skip to content', contact: 'Contact' }

export const hero = {
  headline: 'AI and blockchain platforms, built to be built on.',
  paragraph:
    'Ork AI Labs designs and builds the software. It also runs the developer relations: education, docs, onboarding, support and partnerships. One company does both, so the docs are written alongside the product.',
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
      aim: 'The first release is scoped to ship in months, on an architecture other teams can extend without a rewrite.',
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
      aim: 'Every automated workflow is built to log what it did, so engineers can check its work.',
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
    'The developer ring doubles in size as more builders join.',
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
    'Ork AI Labs was formed in 2026. The work below is Ali’s, done before the company existed.',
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
      text: 'Judge or mentor at developer hackathons, including ETHDenver 2025, Protocol Labs’ PL Genesis in 2025, and ETHGlobal’s Agentic Ethereum 2025.',
      pattern: 'tables',
      sources: [],
    },
  ],
}

export const about = {
  headline: 'Ali Serag El-Din',
  paragraphs: [
    'Ali Serag El-Din is a software engineer and product builder. At Flow Foundation he was Developer Relations Lead for the Flow blockchain, responsible for documentation, developer tools, education and hackathons. He also founded CovidImpact and was technical architect of WeShield, two AI products.',
    'He owns and manages Ork AI Labs LLC, a Texas company that builds AI and blockchain software platforms and the developer communities around them.',
  ],
}

export const contact = { headline: 'Contact', line: 'General inquiries:' }

export const footer = '© 2026 Ork AI Labs LLC, a Texas limited liability company. Cedar Park, Texas.'

export const notFound = { line: 'This page does not exist.', link: 'Go to the Ork AI Labs home page' }
