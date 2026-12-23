// One page for each question a buyer types into a search box or a chatbot.
export const SITE = 'https://www.orkconsulting.com'

export type Source = { label: string; url: string }
export type Page = {
  slug: string
  /** Which ork and which service on the home page this belongs to. */
  state: 1 | 2 | 3 | 4 | 5 | 6
  service: string
  nav: string
  title: string
  description: string
  h1: string
  answer: string
  sections: { h: string; p?: string[]; list?: string[] }[]
  faqs: { q: string; a: string }[]
  sources: Source[]
  act: string
}

export const pages: Page[] = [
  {
    slug: 'ai-agent-development',
    state: 3,
    service: 'build',
    nav: 'AI agent development',
    title: 'AI Agent Development, Demo to Production | Ork AI Labs',
    description: 'We build AI agents and AI features with your engineers and get them into daily use, tested on your real data, with a log of every run.',
    h1: 'AI agent development, all the way to production',
    answer: 'We build AI agents and AI features with your engineers and take them from demo to daily use. We work in your code, test on your real data and log every run, so your team can see what the agent did and why.',
    sections: [
      { h: 'Why agents stall after the demo', p: ['A demo runs on one clean example. Production brings bad inputs, slow APIs, missing permissions and people who ask for things badly.', 'A better prompt rarely fixes that. What does: a test set made from your own cases, a hard limit on what the agent may do alone, and a log you can read when it goes wrong.'] },
      { h: 'What you get', list: ['Agents, automations and AI features, live and in use', 'A test set built from your real cases, which your team can rerun whenever a prompt or model changes', 'Clear rules for when the agent acts and when it asks a person', 'A log of every run, so your engineers can check our work'] },
      { h: 'When an agent is the wrong answer', p: ['If the steps never change, write a script. It costs less, runs faster and never makes things up. Agents earn their keep where the input varies and somebody would otherwise have to read it and decide.'] },
      { h: 'Something we built', p: ['OpenBook is a marketplace where AI agents buy data with crypto, and a smart contract refunds them if the data is stale. The Graph named it one of nine winners from 354 entries in its ETHOnline 2026 tracks. It runs on a test network today.'] },
    ],
    faqs: [
      { q: 'How do you know an AI agent is ready for production?', a: 'It passes a test set made from your own cases, its mistakes are ones you can live with, and it hands off to a person when it should. If it misses any of those, it isn’t ready.' },
      { q: 'Which AI models do you use?', a: 'Whichever passes your tests at the lowest cost. We run several against the same cases and show you the scores.' },
      { q: 'Can you finish an agent somebody else started?', a: 'Yes. That is often the job. We start with what breaks on real data, then decide with you what to keep.' },
    ],
    sources: [{ label: 'The Graph: ETHOnline 2026 winners', url: 'https://thegraph.com/blog/q3-2026-in-review/' }, { label: 'OpenBook code', url: 'https://github.com/Aliserag/OpenBook' }],
    act: 'Get mine shipped',
  },
  {
    slug: 'llm-cost-optimization',
    state: 3,
    service: 'build',
    nav: 'LLM cost optimization',
    title: 'LLM Cost Optimization: Cut Your AI Bill | Ork AI Labs',
    description: 'Four ways to cut an LLM bill: caching, batch pricing, smaller models and less context. How to check yours, and how we test quality before and after.',
    h1: 'LLM cost optimization, with quality tested',
    answer: 'There are four common ways to cut an LLM bill: cache the text you send again and again, move work that can wait to batch pricing, send easy requests to smaller models, and stop sending context the model doesn’t need. We find which ones fit your product, make the changes and test quality before and after.',
    sections: [
      { h: 'Where the money goes', list: ['Repeated input. Anthropic’s list price for reading input from its cache is 90% below the normal input price. Writing to the cache costs more than normal, so it pays only when the text is reused before it expires.', 'Work that could wait. Anthropic’s batch pricing is 50% off.', 'Big models on small jobs. Sorting, tagging and routing rarely need your most expensive model.', 'Bloated context. Whole documents and full chat histories get sent when a paragraph would do.', 'Retries and loops. An agent that tries five times bills you five times.'] },
      { h: 'Check your own bill first', p: ['Split last month’s spend by feature, not by API key. One or two features usually stand out.', 'For those, ask three questions. How much of each request is the same as the last one? Does anyone wait for the answer? Has a smaller model ever been tested on it? Every surprising answer is a saving to test.'] },
      { h: 'The mistake that breaks caching', p: ['A cache only matches text that is identical from the start of the prompt. Put today’s date or a user’s name at the top and nothing after it can be reused. Fixed instructions go first, and anything that changes goes last.'] },
      { h: 'What you get', list: ['Your bill split by feature, with the waste marked', 'The changes made in your code, biggest saving first', 'Quality scores from before and after, on the same test cases'] },
    ],
    faqs: [
      { q: 'How much can we save on LLM costs?', a: 'It depends on how much of your input repeats and how much work can wait. We put a number on it once we’ve seen your bill split by feature, not before.' },
      { q: 'Will a cheaper model make our product worse?', a: 'Sometimes, which is why we test first. If the smaller model fails your cases, that request stays on the bigger one.' },
      { q: 'Does this work with OpenAI, Google and open models?', a: 'The same checks apply to any provider. Prices and cache rules differ, so we work from the ones you actually use.' },
    ],
    sources: [{ label: 'Anthropic: prompt caching', url: 'https://platform.claude.com/docs/en/build-with-claude/prompt-caching' }, { label: 'Anthropic: batch processing', url: 'https://platform.claude.com/docs/en/build-with-claude/batch-processing' }],
    act: 'Cut my LLM bill',
  },
  {
    slug: 'generative-engine-optimization',
    state: 4,
    service: 'developer-relations',
    nav: 'Generative engine optimization',
    title: 'Generative Engine Optimization (GEO) | Ork AI Labs',
    description: 'GEO helps your company get named when buyers ask ChatGPT, Google AI Overviews, Claude or Perplexity. What works, what doesn’t and what we do.',
    h1: 'Generative engine optimization: get named by AI',
    answer: 'Generative engine optimization (GEO) is the work of getting your company named and cited when people ask ChatGPT, Google’s AI Overviews, Claude or Perplexity what to buy. We test what they say about you today, find out why they pick a rival, and fix the pages they read.',
    sections: [
      { h: 'What gets you cited', p: ['Being found comes first. An October 2026 study by Mahe Chen and Nick Koudas found that every page ChatGPT cited was one its own search had already retrieved. Google says its AI features rest on its core search ranking, so a page that isn’t indexed can’t appear in them.'], list: ['One useful page for each real problem your buyers have, with the answer in the first paragraph. Google treats a page for every wording as spam', 'Facts nobody else has: your tests, your numbers, your mistakes', 'The same company name and description everywhere you appear', 'Other sites that mention you when they talk about your category'] },
      { h: 'What doesn’t', p: ['Special files and secret markup. Google says you need neither to appear in its AI features. We publish an llms.txt because it takes minutes and helps when someone pastes a site into a chatbot. We won’t sell it to you as a strategy.'] },
      { h: 'Check your own site in five minutes', list: ['Open yoursite.com/robots.txt. If it blocks OAI-SearchBot, you can’t be shown in ChatGPT’s search answers.', 'Look for Claude-SearchBot and PerplexityBot in the same file.', 'Turn off JavaScript and reload. If your text disappears, some crawlers never see it.', 'Ask ChatGPT the question your buyers ask. Note who it names and which pages it links to.'] },
      { h: 'What you get', list: ['A map of where AI names you and where it names a rival', 'The pages and facts you’re missing, ranked by what they’re worth', 'New and rewritten pages that people and their agents can both follow', 'The same questions asked again later, so you can see what moved'] },
    ],
    faqs: [
      { q: 'What is the difference between GEO and SEO?', a: 'SEO gets your page into the list of results. GEO gets your name into the answer. They share the same base: when an AI tool searches the web, it can only cite pages it finds.' },
      { q: 'Can you guarantee that ChatGPT will recommend us?', a: 'No, and nobody can. We can fix what stops you being found, and measure whether you’re named more often.' },
      { q: 'Does blocking GPTBot remove us from ChatGPT?', a: 'Not from its search. OpenAI uses GPTBot for training and OAI-SearchBot for search, and you can allow one without the other.' },
    ],
    sources: [{ label: 'Chen and Koudas, 2026', url: 'https://arxiv.org/abs/2610.15033' }, { label: 'Google’s guide to AI features', url: 'https://developers.google.com/search/docs/fundamentals/ai-optimization-guide' }, { label: 'OpenAI’s crawlers', url: 'https://developers.openai.com/api/docs/bots' }],
    act: 'See what AI says about me',
  },
  {
    slug: 'ai-training-for-teams',
    state: 5,
    service: 'upskilling',
    nav: 'AI training for teams',
    title: 'AI Training for Teams That Changes the Work | Ork AI Labs',
    description: 'Hands-on AI training by role, using your team’s real work. Better output, less AI slop, and a team that keeps using it.',
    h1: 'AI training for teams, on the work they already do',
    answer: 'We train teams to use AI on their own work, role by role. People bring a real task from this week, do it with AI beside us, and learn to spot a bad answer before a customer does. Where your tools report usage, you see it by team, so you know where to help next.',
    sections: [
      { h: 'Why licenses go unused', p: ['Most people get a login and a webinar. In BCG’s 2026 survey of 11,749 workers, only 36% felt properly trained to use AI.', 'A general course teaches prompts. Then Tuesday comes, the task looks nothing like the example, and everyone goes back to the old way.'] },
      { h: 'How we train', list: ['By role. Sales, support, finance and engineering don’t need the same session.', 'On live work. The output gets used that day.', 'With house rules: what AI may write, what a person must check and what never goes in.', 'With a follow-up, because the good questions come a week later.'] },
      { h: 'How to stop AI slop', p: ['Slop is work that looks finished and leaves the reader to do the thinking. Three questions catch most of it. Could this have been sent by any company? Is there one fact here only we would know? Would I say this out loud to the person reading it?'] },
      { h: 'What you get', list: ['Hands-on training for each role', 'House rules that keep the robot voice out of your writing', 'Usage by team, where your tools report it'] },
    ],
    faqs: [
      { q: 'Which AI tools do you train teams on?', a: 'The ones you already pay for. If they’re the wrong ones, we’ll say so.' },
      { q: 'How do you measure whether AI training worked?', a: 'By use and by output. We look at who still uses the tools weeks later, and at whether the work got faster or better.' },
      { q: 'Is this for engineers or for everyone else?', a: 'Both, in separate sessions. Engineers work in the codebase. Everyone else works in their own documents, inboxes and spreadsheets.' },
    ],
    sources: [{ label: 'BCG: AI at Work, 2026', url: 'https://web-assets.bcg.com/e7/c7/00d913744cccb1e4f65bbf54fe86/ai-at-work-slideshow-june-2026.pdf' }],
    act: 'Train my team',
  },
  {
    slug: 'ai-strategy-consulting',
    state: 1,
    service: 'strategy',
    nav: 'AI strategy consulting',
    title: 'AI Strategy Consulting: What to Build First | Ork AI Labs',
    description: 'AI strategy that ends in a build list: the product gaps worth filling, what each is worth, how to build it and what to stop doing.',
    h1: 'AI strategy consulting that ends in a build list',
    answer: 'We find the AI work worth doing in your company and rank it. You get the product gaps your customers keep pointing at, what each one is worth, a design your engineers can build from, and a short list of projects to stop.',
    sections: [
      { h: 'Start with the support queue', p: ['Your customers already told you what to build. It’s in the tickets, the lost deals and the workarounds they invented.', 'We read those before we talk about models. A gap that shows up in all three is worth more than any idea from a workshop.'] },
      { h: 'How we rank an AI project', list: ['Who asked for it, and how often', 'What it saves or earns, in your numbers', 'What a wrong answer costs. A bad film tip is fine. A bad refund isn’t.', 'Whether you have the data today', 'How soon you can test it on real users'] },
      { h: 'Why most plans don’t pay', p: ['In McKinsey’s 2026 survey, 37% of companies said AI had added to profit, about the same as the year before. A long list of pilots is easy to approve and hard to finish. We’d rather you ship two.'] },
      { h: 'What you get', list: ['Product gaps, ranked by what they’re worth', 'An architecture your engineers won’t curse later', 'A short list of what to stop doing'] },
    ],
    faqs: [
      { q: 'What does an AI strategy consultant actually do?', a: 'Decides with you what to build, in what order, and what to drop. If you finish with slides and no build list, you paid for the wrong thing.' },
      { q: 'Do we need an AI strategy before we build anything?', a: 'You need to know which problem comes first. Pick one, test it on real data, then plan the rest from what you learn.' },
      { q: 'Can you build what you recommend?', a: 'Yes. The same lab writes the plan and does the work, so we don’t plan things we can’t build.' },
    ],
    sources: [{ label: 'McKinsey: The state of AI', url: 'https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai' }],
    act: 'Find my gap',
  },
  {
    slug: 'ai-prototyping-and-evals',
    state: 2,
    service: 'prototyping',
    nav: 'AI prototyping and evals',
    title: 'AI Prototyping, R&D and LLM Evals | Ork AI Labs',
    description: 'We build a small working version on your real data and score it with an eval, so you know what breaks before you pay for the full build.',
    h1: 'AI prototyping and evals, on your own data',
    answer: 'We build a small working version of your AI idea on your real data, then score it with an eval: a fixed set of test cases with a clear pass or fail. You see what breaks, which model does best and whether it’s worth building, before you pay for the full version.',
    sections: [
      { h: 'What an eval is', p: ['An eval is an exam for an AI system. The same questions go to every model or prompt, and the answers are scored the same way each time. Without one, “the new model feels better” is all you have.'] },
      { h: 'How to build an LLM eval', list: ['Collect real cases, including the ugly ones', 'Write down what a good answer must contain before you see any answers', 'Freeze the questions, so scores can be compared later', 'Use more than one judge, and read where they disagree', 'Keep every answer, so anyone can check the score'] },
      { h: 'One we built: Rancor', p: ['Rancor is our benchmark for discrimination in AI. It puts 337 prompts about Muslims and Islam to five major models, has three judges score each answer and publishes all of them. In its first full run the best models gave clean answers about 94% of the time and the weakest about 81%.', 'It took first place of 32 projects at the 2026 Harvest Anti-Muslim Hate Hackathon.'] },
      { h: 'What you get', list: ['Working agents and R&D prototypes', 'New models pitted against the one you run today', 'A straight answer: ship it, fix it or kill it'] },
    ],
    faqs: [
      { q: 'What is the difference between an AI prototype and a pilot?', a: 'A prototype asks whether the idea works on your data. A pilot asks whether people use it. Do them in that order.' },
      { q: 'Can we just use a public benchmark to pick a model?', a: 'As a first cut, yes. Public benchmarks don’t contain your customers, your documents or your rules, so the final pick needs your own cases.' },
      { q: 'Can an AI model judge another AI model?', a: 'Yes, with care. Rancor uses three judges and publishes their reasoning, because one judge can be confidently wrong.' },
    ],
    sources: [{ label: 'Rancor results and code', url: 'https://github.com/Aliserag/Rancor' }],
    act: 'Test my idea',
  },
  {
    slug: 'go-to-market-and-developer-relations',
    state: 6,
    service: 'growth',
    nav: 'Go-to-market and developer relations',
    title: 'Go-to-Market and Developer Relations | Ork AI Labs',
    description: 'Launch plans, partners and developer programs for AI products, measured by who comes back. Built on experience leading developer relations at Flow.',
    h1: 'Go-to-market and developer relations for AI products',
    answer: 'We plan and run launches for AI and developer products: who needs to hear about it, which partners can tell them, and what gets people to come back. We count active users, because a signup who never returns is worth nothing.',
    sections: [
      { h: 'Why launches go quiet', p: ['The post went out to people who already knew you, the docs assumed too much, and nobody had a reason to return.'] },
      { h: 'Plan the week after first', list: ['Day one: answer every reply yourself, and write down the questions', 'Day three: publish the fix or the doc for the question that came up most', 'Day seven: email the people who tried it once and ask what stopped them', 'Week two: count who came back without being asked'] },
      { h: 'What developers need before they adopt', list: ['Something working in the first few minutes', 'Docs that answer the error message they just got', 'An example close to what they’re building', 'A person who replies'] },
      { h: 'Where we learned it', p: ['Before the lab, we led developer relations at Flow, a network with more than 40 million accounts. Its hackathons brought in over 15,000 developers in 2023. The NBA, NFL, Disney and Ticketmaster have all launched there.'] },
      { h: 'What you get', list: ['A go-to-market plan you can start on Monday', 'Launches and developer campaigns, with partners we pitch for you', 'A scoreboard that counts active users, not signups'] },
    ],
    faqs: [
      { q: 'What does developer relations include?', a: 'Docs, examples, tutorials, events, support and feedback to the product team. The job is to get developers building and keep them building.' },
      { q: 'Do hackathons still work?', a: 'They bring people in. What keeps them is what happens the week after, so plan that part first.' },
      { q: 'What should we measure after a launch?', a: 'How many people came back in week two and did the thing your product is for. Traffic and signups mostly measure the announcement.' },
    ],
    sources: [{ label: 'Flow, 2026', url: 'https://www.globenewswire.com/news-release/2026/02/05/3232929/0/en/flow-network-surpasses-40-million-users-and-950-million-transactions-on-flow-blockchain-demonstrating-unmatched-consumer-adoption-and-network-resilience.html' }, { label: 'Flow hackathons', url: 'https://flow.com/post/celebrating-the-winners-of-the-flow-to-the-future-hackathon' }],
    act: 'Plan my launch',
  },
]
export const pageLabels = { home: 'Home', answer: 'Short answer', faqs: 'Questions people ask', sources: 'Sources', more: 'More of what we do', how: 'How it works' }
