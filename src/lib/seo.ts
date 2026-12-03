export interface SeoInput {
  focusKeyword: string
  title: string
  seoTitle: string
  metaDescription: string
  summary: string
  slug: string
  html: string
  hasImage: boolean
  imageCaption: string
  tags: string[]
}

export interface SeoCheck {
  id: string
  group: 'Basic SEO' | 'Additional' | 'Title Readability' | 'Content Readability'
  ok: boolean
  /** Points earned out of `weight`. */
  points: number
  weight: number
  message: string
}

export interface SeoResult {
  score: number
  checks: SeoCheck[]
  words: number
  effectiveTitle: string
  effectiveDescription: string
}

const POWER_WORDS = [
  // English
  'breaking', 'exclusive', 'shocking', 'big', 'latest', 'revealed', 'secret', 'amazing',
  'live', 'update', 'first', 'new', 'top', 'best', 'massive', 'viral', 'alert',
  // Hindi
  'बड़ी', 'बड़ा', 'ख़ुलासा', 'खुलासा', 'ब्रेकिंग', 'एक्सक्लूसिव', 'चौंकाने', 'ताज़ा', 'ताजा',
  'लाइव', 'वायरल', 'अलर्ट', 'पहली', 'बड़ी ख़बर', 'हैरान', 'सनसनीखेज़',
]

export const TITLE_RANGE = [40, 65] as const
export const DESC_RANGE = [120, 160] as const

function textFromHtml(html: string) {
  if (typeof DOMParser !== 'undefined') {
    const doc = new DOMParser().parseFromString(html, 'text/html')
    return doc.body.textContent ?? ''
  }
  return html.replace(/<[^>]+>/g, ' ')
}

function parseHtml(html: string) {
  if (typeof DOMParser === 'undefined') return null
  return new DOMParser().parseFromString(html, 'text/html')
}

const norm = (s: string) => s.toLowerCase().normalize('NFC').replace(/\s+/g, ' ').trim()

function countOccurrences(haystack: string, needle: string) {
  if (!needle) return 0
  let count = 0
  let i = haystack.indexOf(needle)
  while (i !== -1) {
    count++
    i = haystack.indexOf(needle, i + needle.length)
  }
  return count
}

export function analyzeSeo(input: SeoInput): SeoResult {
  const kw = norm(input.focusKeyword)
  const effectiveTitle = input.seoTitle.trim() || input.title.trim()
  const effectiveDescription = input.metaDescription.trim() || input.summary.trim()
  const text = textFromHtml(input.html)
  const ntext = norm(text)
  const words = text.split(/\s+/).filter(Boolean).length
  const doc = parseHtml(input.html)
  const checks: SeoCheck[] = []

  const add = (
    id: string,
    group: SeoCheck['group'],
    weight: number,
    ok: boolean,
    message: string,
    partial?: number,
  ) => {
    checks.push({ id, group, weight, ok, points: ok ? weight : (partial ?? 0), message })
  }

  // Basic SEO
  if (!kw) {
    add('kw-set', 'Basic SEO', 10, false, 'Set a focus keyword for this story.')
  } else {
    add('kw-set', 'Basic SEO', 4, true, `Focus keyword: “${input.focusKeyword.trim()}”.`)
    add(
      'kw-title',
      'Basic SEO',
      10,
      norm(effectiveTitle).includes(kw),
      norm(effectiveTitle).includes(kw)
        ? 'Focus keyword is in the SEO title.'
        : 'Add the focus keyword to the SEO title.',
    )
    const titleStart = norm(effectiveTitle).indexOf(kw)
    add(
      'kw-title-start',
      'Title Readability',
      4,
      titleStart !== -1 && titleStart <= norm(effectiveTitle).length / 2,
      titleStart !== -1 && titleStart <= norm(effectiveTitle).length / 2
        ? 'Focus keyword appears near the start of the title.'
        : 'Move the focus keyword closer to the start of the title.',
    )
    add(
      'kw-desc',
      'Basic SEO',
      8,
      norm(effectiveDescription).includes(kw),
      norm(effectiveDescription).includes(kw)
        ? 'Focus keyword is in the meta description.'
        : 'Use the focus keyword in the meta description.',
    )
    const slugKw = kw.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    const slugOk = slugKw ? input.slug.includes(slugKw) : input.slug.length > 0
    add(
      'kw-url',
      'Basic SEO',
      6,
      slugOk,
      slugOk
        ? slugKw
          ? 'URL contains the focus keyword.'
          : 'URL has a readable English slug.'
        : slugKw
          ? 'Use the focus keyword in the URL slug.'
          : 'Add an English URL slug that describes the story.',
    )
    const first = norm(text.split(/\s+/).slice(0, Math.max(60, Math.ceil(words * 0.1))).join(' '))
    add(
      'kw-intro',
      'Basic SEO',
      8,
      first.includes(kw),
      first.includes(kw)
        ? 'Focus keyword appears in the opening paragraph.'
        : 'Use the focus keyword in the first paragraph.',
    )
    add(
      'kw-content',
      'Basic SEO',
      6,
      ntext.includes(kw),
      ntext.includes(kw) ? 'Focus keyword is used in the content.' : 'Use the focus keyword in the story.',
    )
    const kwWords = kw.split(' ').length
    const density = words ? ((countOccurrences(ntext, kw) * kwWords) / words) * 100 : 0
    const densityOk = density >= 0.5 && density <= 2.5
    add(
      'kw-density',
      'Additional',
      6,
      densityOk,
      `Keyword density is ${density.toFixed(1)}% (aim for 0.5–2.5%).`,
      density > 0 ? 3 : 0,
    )
    const headings = doc ? Array.from(doc.querySelectorAll('h2, h3, h4')).map((h) => norm(h.textContent ?? '')) : []
    const inHeading = headings.some((h) => h.includes(kw))
    add(
      'kw-subheading',
      'Additional',
      5,
      inHeading,
      inHeading ? 'Focus keyword is in a sub-heading.' : 'Use the focus keyword in at least one sub-heading (H2/H3).',
    )
    const alts = doc ? Array.from(doc.querySelectorAll('img')).map((i) => norm(i.getAttribute('alt') ?? '')) : []
    const altOk = alts.some((a) => a.includes(kw)) || norm(input.imageCaption).includes(kw)
    add(
      'kw-alt',
      'Additional',
      4,
      altOk,
      altOk ? 'An image caption or alt text has the focus keyword.' : 'Add the focus keyword to an image caption or alt text.',
    )
  }

  // Length checks
  const tl = effectiveTitle.length
  add(
    'title-length',
    'Title Readability',
    6,
    tl >= TITLE_RANGE[0] && tl <= TITLE_RANGE[1],
    `SEO title is ${tl} characters (best: ${TITLE_RANGE[0]}–${TITLE_RANGE[1]}).`,
    tl > 0 ? 3 : 0,
  )
  const dl = effectiveDescription.length
  add(
    'desc-length',
    'Basic SEO',
    6,
    dl >= DESC_RANGE[0] && dl <= DESC_RANGE[1],
    dl === 0
      ? 'Write a meta description.'
      : `Meta description is ${dl} characters (best: ${DESC_RANGE[0]}–${DESC_RANGE[1]}).`,
    dl > 0 ? 3 : 0,
  )
  add(
    'content-length',
    'Basic SEO',
    16,
    words >= 300,
    `Story has ${words} words (aim for 300+; 600+ ranks better).`,
    words >= 150 ? 8 : 0,
  )
  const hasNumber = /\d|[०-९]/.test(effectiveTitle)
  add('title-number', 'Title Readability', 2, hasNumber, hasNumber ? 'Title contains a number.' : 'Titles with a number often get more clicks.')
  const titleLower = norm(effectiveTitle)
  const power = POWER_WORDS.some((w) => titleLower.includes(w))
  add('title-power', 'Title Readability', 3, power, power ? 'Title uses a power word.' : 'Add a power word (e.g. “बड़ी”, “ख़ुलासा”, “Breaking”).')

  // Links, media, readability
  const links = doc ? Array.from(doc.querySelectorAll('a[href]')).map((a) => a.getAttribute('href') ?? '') : []
  const internal = links.filter((h) => h.startsWith('/') || h.includes('trendkhabar.com')).length
  const external = links.length - internal
  add('links-internal', 'Additional', 4, internal > 0, internal ? `${internal} internal link(s).` : 'Link to another TrendKhabar story.')
  add('links-external', 'Additional', 2, external > 0, external ? `${external} external link(s) to sources.` : 'Link to an original source.')
  add('image', 'Additional', 5, input.hasImage, input.hasImage ? 'Story has a featured image.' : 'Add a featured image.')
  add('tags', 'Additional', 2, input.tags.length >= 2, input.tags.length >= 2 ? 'Tags added.' : 'Add at least 2 tags.')

  const paragraphs = doc ? Array.from(doc.querySelectorAll('p')).map((p) => (p.textContent ?? '').split(/\s+/).filter(Boolean).length) : []
  const longParas = paragraphs.filter((n) => n > 120).length
  add(
    'short-paragraphs',
    'Content Readability',
    3,
    longParas === 0,
    longParas === 0 ? 'Paragraphs are short and easy to read.' : `${longParas} paragraph(s) are over 120 words; split them.`,
  )
  const hasSubheadings = doc ? doc.querySelectorAll('h2, h3').length > 0 : false
  add(
    'subheadings',
    'Content Readability',
    3,
    hasSubheadings || words < 300,
    hasSubheadings ? 'Content uses sub-headings.' : 'Break long stories up with sub-headings.',
  )

  const total = checks.reduce((n, c) => n + c.weight, 0)
  const earned = checks.reduce((n, c) => n + c.points, 0)
  return {
    score: total ? Math.round((earned / total) * 100) : 0,
    checks,
    words,
    effectiveTitle,
    effectiveDescription,
  }
}

export function scoreTone(score: number) {
  if (score >= 80) return { label: 'Good', className: 'bg-emerald-500 text-white', text: 'text-emerald-600' }
  if (score >= 50) return { label: 'Needs work', className: 'bg-amber-500 text-white', text: 'text-amber-600' }
  return { label: 'Poor', className: 'bg-red-500 text-white', text: 'text-red-600' }
}
