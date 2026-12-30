import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import react from '@vitejs/plugin-react'
import { build, type Plugin } from 'vite'
import { ADDRESS, CONTACT_EMAIL, NOT_TO_CONFUSE, PHONE, PROFILES, SOCIALS } from './src/company.ts'
import { PAGES, SITE, type Path } from './src/pages/meta.ts'

/**
 * Everything search engines and AI assistants read, written at build time from
 * the pages themselves so it can't drift from the copy:
 *   - every page as finished HTML with its own title, description, address and
 *     structured data (most AI crawlers don't run JavaScript)
 *   - sitemap.xml, llms.txt and llms-full.txt
 */

const ORG = `${SITE}/#organization`
const SERVICES: Partial<Record<Path, string>> = {
  '/websites': 'Website Design & Development',
  '/app-development': 'App Development',
  '/ai-automation': 'AI Customer Service Automation',
  '/digital-marketing': 'Digital Marketing',
}
const LABELS: Partial<Record<Path, string>> = { ...SERVICES, '/pricing': 'Pricing', '/live-projects': 'Live Projects', '/free-inspection': 'Free Website Inspection', '/missed-calls': 'Bob Answers Your Calls', '/why-bookingbob': 'Why BookingBob', '/about': 'About Us', '/privacy-policy': 'Privacy Policy', '/terms': 'Terms and Conditions', '/refund-policy': 'Cancellation and Refund Policy' }

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const text = (html: string) =>
  html
    .replace(/<[^>]+>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')

type Question = { q: string; a: string }
/** the questions as they stand on the page (see Faq in components/Blocks.tsx) */
const questions = (body: string): Question[] =>
  [...body.matchAll(/<summary>(.*?)<\/summary><p>(.*?)<\/p>/gs)].map(([, q, a]) => ({ q: text(q), a: text(a) }))

function structuredData(path: Path, faq: Question[]) {
  const url = SITE + path
  const { title, description } = PAGES[path]
  const graph: object[] = [
    {
      '@type': 'Organization',
      '@id': ORG,
      name: 'BookingBob',
      url: `${SITE}/`,
      logo: `${SITE}/logo.png`,
      description: PAGES['/'].description,
      disambiguatingDescription: NOT_TO_CONFUSE,
      sameAs: PROFILES,
      email: CONTACT_EMAIL,
      telephone: PHONE,
      address: {
        '@type': 'PostalAddress',
        streetAddress: ADDRESS.street,
        addressLocality: ADDRESS.city,
        addressRegion: ADDRESS.state,
        postalCode: ADDRESS.zip,
        addressCountry: 'US',
      },
      knowsAbout: Object.values(SERVICES),
    },
    { '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: 'BookingBob', inLanguage: 'en', publisher: { '@id': ORG } },
    { '@type': 'WebPage', '@id': `${url}#webpage`, url, name: title, description, inLanguage: 'en', isPartOf: { '@id': `${SITE}/#website` }, about: { '@id': ORG } },
  ]
  if (path !== '/')
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'BookingBob', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: LABELS[path], item: url },
      ],
    })
  for (const [page, name] of Object.entries(SERVICES) as [Path, string][])
    if (path === page || path === '/' || path === '/pricing')
      graph.push({
        '@type': 'Service',
        '@id': `${SITE}${page}#service`,
        name,
        serviceType: name,
        description: PAGES[page].description,
        url: SITE + page,
        provider: { '@id': ORG },
        ...(page === '/websites' && {
          offers: { '@type': 'Offer', priceSpecification: { '@type': 'PriceSpecification', minPrice: 1399, priceCurrency: 'USD' } },
        }),
      })
  if (faq.length)
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: faq.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    })
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')
}

/** swaps the homepage's head tags for this page's own */
function head(html: string, path: Path) {
  const { title, description } = PAGES[path]
  const url = SITE + path
  const swap = (tag: RegExp, value: string) => {
    if (!tag.test(html)) throw new Error(`index.html has no ${tag}`)
    html = html.replace(tag, (_, before: string) => before + esc(value))
  }
  swap(/(<title>)[^<]*/, title)
  swap(/(rel="canonical"\s+href=")[^"]*/, url)
  swap(/(property="og:url"\s+content=")[^"]*/, url)
  swap(/(name="description"\s+content=")[^"]*/, description)
  for (const p of ['property="og', 'name="twitter']) {
    if (path !== '/') swap(new RegExp(`(${p}:title"\\s+content=")[^"]*`), title)
    swap(new RegExp(`(${p}:description"\\s+content=")[^"]*`), description)
  }
  return html
}

const link = (p: Path) => `- [${LABELS[p] ?? 'Home'}](${SITE}${p}): ${PAGES[p].description}`

function llms(faqs: Map<Path, Question[]>, full: boolean) {
  const lines = [
    '# BookingBob',
    '',
    '> BookingBob builds websites and apps, sets up AI customer service assistants and runs digital marketing for small and growing businesses. Websites start at $1,399 (USD), or $699 for new customers who claim the offer and send their request within 24 hours of their first visit. Apps, AI automation and digital marketing are quoted per project.',
    '',
    NOT_TO_CONFUSE,
    '',
    `Official pages: ${[`[Website](${SITE}/)`, ...SOCIALS.map((s) => `[${s.name}](${s.url})`)].join(', ')}`,
    '',
    '## Services',
    '',
    ...(Object.keys(SERVICES) as Path[]).map(link),
    '',
    '## More',
    '',
    ...(['/', '/live-projects', '/free-inspection', '/missed-calls', '/pricing', '/why-bookingbob', '/about', '/privacy-policy', '/terms', '/refund-policy'] as Path[]).map(link),
  ]
  if (!full) lines.push(`- [All questions and answers](${SITE}/llms-full.txt): every question answered on the site, in one file`)
  else
    for (const [path, faq] of faqs) {
      if (!faq.length) continue
      lines.push('', `## Questions: ${LABELS[path] ?? 'BookingBob'}`, '', `Source: ${SITE}${path}`)
      for (const { q, a } of faq) lines.push('', `### ${q}`, '', a)
    }
  return lines.join('\n') + '\n'
}

export function seo(): Plugin {
  let root = ''
  let out = ''
  return {
    name: 'seo',
    apply: 'build',
    configResolved(c) {
      root = c.root
      out = resolve(c.root, c.build.outDir)
    },
    async closeBundle() {
      const tmp = join(root, 'node_modules/.tmp/prerender')
      await build({
        root,
        configFile: false,
        publicDir: false,
        logLevel: 'warn',
        plugins: [react()],
        build: { ssr: 'src/prerender.tsx', outDir: tmp, emptyOutDir: true, rolldownOptions: { output: { entryFileNames: 'prerender.mjs' } } },
      })
      const { render } = (await import(pathToFileURL(join(tmp, 'prerender.mjs')).href)) as { render: (p: Path) => string }

      const html = readFileSync(join(out, 'index.html'), 'utf8')
      const slot = '<div id="root"></div>'
      if (!html.includes(slot)) throw new Error(`index.html has no ${slot}`)
      const faqs = new Map<Path, Question[]>()
      for (const path of Object.keys(PAGES) as Path[]) {
        const body = render(path)
        const faq = questions(body)
        faqs.set(path, faq)
        const page = head(html, path)
          .replace('</head>', () => `  <script type="application/ld+json">${structuredData(path, faq)}</script>\n  </head>`)
          .replace(slot, () => `<div id="root">${body}</div>`)
        mkdirSync(join(out, path), { recursive: true })
        writeFileSync(join(out, path, 'index.html'), page)
      }

      const urls = Object.keys(PAGES).map((p) => `  <url><loc>${SITE}${p}</loc></url>`)
      writeFileSync(
        join(out, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
      )
      writeFileSync(join(out, 'llms.txt'), llms(faqs, false))
      writeFileSync(join(out, 'llms-full.txt'), llms(faqs, true))
    },
  }
}
