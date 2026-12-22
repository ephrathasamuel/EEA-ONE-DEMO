// Live search over OpenAlex (about 250 million scholarly works, free, no key, CORS open).
// Checked 22 Dec 2026: plain `search=` matches full text and ranks famous unrelated papers first,
// so we search titles and abstracts only.
import { concepts } from '../research/engine'
import { isAmharic as isAmharicText } from '../research/corpus'

export type Sort = 'relevant' | 'cited' | 'recent'
export type Filters = { sort: Sort; aboutEthiopia: boolean; ethiopianAuthors: boolean; openOnly: boolean; from: string }
export const DEFAULT_FILTERS: Filters = { sort: 'relevant', aboutEthiopia: true, ethiopianAuthors: false, openOnly: false, from: '' }

export type Paper = {
  id: string; title: string; year: number | null; cites: number; type: string; status: Status
  venue: string; inDoaj: boolean; retracted: boolean; oaUrl: string; link: string; doi: string
  authors: string[]; moreAuthors: number; ethiopian: boolean; topic: string; refs: number; abstract: string
}
export type Status = 'journal' | 'working' | 'thesis' | 'report' | 'book' | 'review' | 'unknown'
export const STATUS_LABEL: Record<Status, string> = { journal: 'Journal article', working: 'Working paper or preprint', thesis: 'Thesis', report: 'Report', book: 'Book or chapter', review: 'Review article', unknown: 'Status unknown' }

export type Page = { papers: Paper[]; total: number; url: string; at: string }

const API = 'https://api.openalex.org/works'
const FIELDS = 'id,doi,display_name,publication_year,cited_by_count,type,primary_location,open_access,authorships,abstract_inverted_index,referenced_works_count,is_retracted,primary_topic'
const STOP = new Set('a an the of and or to in on for by with is are was were be been it its this that these those what which who how why when where does do did has have had from at as than more most about into over after before since will would can could should may might must not no our their there they we you your i me my us very much many any some such also only just so if but please tell show explain find give me papers paper research study studies evidence literature on effect effects impact impacts matter matters affect affects affected role really work happen happened cause causes lead leads help helps change changes use using used way ways between during under within among versus vs'.split(' '))

/** Turn a question (English or Amharic) into the keywords actually sent, so the user sees exactly what was searched. */
export function keywords(q: string): { terms: string; translated: boolean } {
  const clean = q.replace(/[?!.,;:()"“”|]/g, ' ')
  if (isAmharicText(clean)) {
    const found = concepts(clean).map(c => c.en[0])
    const latin = clean.split(/\s+/).filter(w => /^[a-z0-9-]{3,}$/i.test(w))
    return { terms: [...new Set([...found, ...latin])].join(' '), translated: true }
  }
  const words = clean.toLowerCase().split(/\s+/).filter(w => w.length > 1 && !STOP.has(w))
  return { terms: [...new Set(words)].join(' '), translated: false }
}

/** relaxed: no work matched every term, so match any term (still about Ethiopia when asked), best matches first. */
export function buildUrl(terms: string, f: Filters, page = 1, relaxed = false): string {
  let t = terms.replace(/[,:|()]/g, ' ').replace(/\b(AND|OR|NOT)\b/g, ' ').replace(/\s+/g, ' ').trim()
  const eth = f.aboutEthiopia && !/ethiopi/i.test(t)
  if (relaxed) t = `(${t.split(' ').join(' OR ')})${eth ? ' AND Ethiopia' : ''}`
  else if (eth) t += ' Ethiopia'
  const filters = [`title_and_abstract.search:${t}`]
  if (f.ethiopianAuthors) filters.push('institutions.country_code:et')
  if (f.openOnly) filters.push('is_oa:true')
  if (/^\d{4}$/.test(f.from)) filters.push(`from_publication_date:${f.from}-01-01`)
  const p = new URLSearchParams({ filter: filters.join(','), per_page: '15', page: String(page), select: FIELDS })
  if (f.sort === 'cited' && !relaxed) p.set('sort', 'cited_by_count:desc')
  if (f.sort === 'recent' && !relaxed) p.set('sort', 'publication_date:desc')
  return `${API}?${p.toString()}`
}

export const trailUrl = (id: string, dir: 'citedBy' | 'refs') =>
  `${API}?${new URLSearchParams({ filter: dir === 'citedBy' ? `cites:${id}` : `cited_by:${id}`, sort: 'cited_by_count:desc', per_page: '15', select: FIELDS }).toString()}`

type Raw = {
  id: string; doi: string | null; display_name: string | null; publication_year: number | null; cited_by_count: number; type: string | null
  primary_location: { landing_page_url: string | null; source: { display_name: string; type: string | null; is_in_doaj?: boolean } | null } | null
  open_access: { is_oa: boolean; oa_url: string | null } | null
  authorships: { author: { display_name: string }; institutions: { country_code: string | null }[] }[]
  abstract_inverted_index: Record<string, number[]> | null; referenced_works_count: number; is_retracted: boolean
  primary_topic: { display_name: string } | null
}

export function abstractOf(inv: Record<string, number[]> | null): string {
  if (!inv) return ''
  const words: string[] = []
  for (const [w, pos] of Object.entries(inv)) for (const i of pos) words[i] = w
  return words.filter(Boolean).join(' ')
}

export function statusOf(type: string | null, sourceType: string | null | undefined): Status {
  if (type === 'dissertation') return 'thesis'
  if (type === 'report') return 'report'
  if (type === 'preprint') return 'working'
  if (type === 'review') return 'review'
  if (type === 'book' || type === 'book-chapter') return 'book'
  if (type === 'article') return sourceType === 'journal' ? 'journal' : sourceType === 'repository' ? 'working' : 'unknown'
  return 'unknown'
}

export function toPaper(w: Raw): Paper {
  const src = w.primary_location?.source
  const doi = w.doi ? w.doi.replace('https://doi.org/', '') : ''
  return {
    id: w.id.split('/').pop() || w.id, title: w.display_name || 'Untitled', year: w.publication_year, cites: w.cited_by_count || 0,
    type: w.type || '', status: statusOf(w.type, src?.type), venue: src?.display_name || '', inDoaj: !!src?.is_in_doaj,
    retracted: !!w.is_retracted, oaUrl: w.open_access?.is_oa ? w.open_access.oa_url || '' : '',
    link: w.doi || w.primary_location?.landing_page_url || w.id, doi,
    authors: (w.authorships || []).slice(0, 3).map(a => a.author.display_name), moreAuthors: Math.max(0, (w.authorships || []).length - 3),
    ethiopian: (w.authorships || []).some(a => a.institutions.some(i => i.country_code === 'ET')),
    topic: w.primary_topic?.display_name || '', refs: w.referenced_works_count || 0, abstract: abstractOf(w.abstract_inverted_index),
  }
}

const cache = new Map<string, Page>()
export async function fetchPage(url: string, signal?: AbortSignal): Promise<Page> {
  const hit = cache.get(url); if (hit) return hit
  const ctl = new AbortController(); const stop = window.setTimeout(() => ctl.abort(), 15000)
  signal?.addEventListener('abort', () => ctl.abort())
  try {
    const res = await fetch(url, { signal: ctl.signal })
    if (!res.ok) throw new Error(res.status === 429 ? 'busy' : `http ${res.status}`)
    const d = await res.json() as { meta: { count: number }; results: Raw[] }
    const page = { papers: d.results.map(toPaper), total: d.meta.count, url, at: new Date().toISOString() }
    cache.set(url, page); return page
  } finally { window.clearTimeout(stop) }
}
