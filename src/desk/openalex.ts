// Live search over OpenAlex (about 250 million scholarly works, free, no key, CORS open).
// Checked 22 Dec 2026: plain `search=` matches full text and ranks famous unrelated papers first,
// so we search titles and abstracts only.
import { concepts } from '../research/engine'
import { isAmharic as isAmharicText } from '../research/corpus'

export type Sort = 'relevant' | 'cited' | 'recent'
export type Facet = { id: string; name: string }
export type Filters = { sort: Sort; aboutEthiopia: boolean; ethiopianAuthors: boolean; openOnly: boolean; from: string; inst?: Facet | null; topic?: Facet | null }
export const DEFAULT_FILTERS: Filters = { sort: 'relevant', aboutEthiopia: true, ethiopianAuthors: false, openOnly: false, from: '', inst: null, topic: null }
export type Copy = { url: string; source: string; version: string }

export type Paper = {
  id: string; title: string; year: number | null; cites: number; type: string; status: Status
  venue: string; inDoaj: boolean; retracted: boolean; oaUrl: string; link: string; doi: string
  authors: string[]; moreAuthors: number; ethiopian: boolean; topic: string; topicId: string; refs: number; abstract: string; copies: Copy[]
}
export type Status = 'journal' | 'working' | 'thesis' | 'report' | 'book' | 'review' | 'unknown'
export const STATUS_LABEL: Record<Status, string> = { journal: 'Journal article', working: 'Working paper or preprint', thesis: 'Thesis', report: 'Report', book: 'Book or chapter', review: 'Review article', unknown: 'Status unknown' }

/** savedOn: the page came from the saved copy shipped with the app (see saved-searches.json), not a live search. */
export type Page = { papers: Paper[]; total: number; url: string; at: string; cached?: boolean; savedOn?: string }

const API = 'https://api.openalex.org/works'
const FIELDS = 'id,doi,display_name,publication_year,cited_by_count,type,primary_location,open_access,authorships,abstract_inverted_index,referenced_works_count,is_retracted,primary_topic,locations'
const STOP = new Set('a an the of and or to in on for by with is are was were be been it its this that these those what which who how why when where does do did has have had from at as than more most about into over after before since will would can could should may might must not no our their there they we you your i me my us very much many any some such also only just so if but please tell show explain find give me papers paper research study studies evidence literature on effect effects impact impacts matter matters affect affects affected role really work happen happened cause causes lead leads help helps change changes use using used way ways between during under within among versus vs'.split(' '))

/** Turn a question (English or Amharic) into the keywords actually sent, so the user sees exactly what was searched. */
export function keywords(q: string): { terms: string; translated: boolean } {
  const clean = q.replace(/['’]s\b/gi, '').replace(/[?!.,;:()"“”|]/g, ' ')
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
  let t = terms.replace(/[,:|()"'“”]/g, ' ').replace(/\b(AND|OR|NOT)\b/g, ' ').replace(/\s+/g, ' ').trim()
  const eth = f.aboutEthiopia && !/ethiopi/i.test(t)
  if (relaxed) {
    // Any of the words, but still about Ethiopia when asked: a country name in the question must not become optional.
    const words = t.split(' ').filter(w => !(f.aboutEthiopia && /^ethiopi/i.test(w)))
    t = `(${(words.length ? words : t.split(' ')).join(' OR ')})${f.aboutEthiopia ? ' AND Ethiopia' : ''}`
  }
  else if (eth) t += ' Ethiopia'
  const filters = t ? [`title_and_abstract.search:${t}`] : []
  if (f.inst) filters.push(`institutions.id:${f.inst.id}`)
  if (f.topic) filters.push(`primary_topic.id:${f.topic.id}`)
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
  primary_topic: { id: string; display_name: string } | null
  locations?: { is_oa: boolean; pdf_url: string | null; landing_page_url: string | null; version: string | null; source: { display_name: string } | null }[]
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
    topic: w.primary_topic?.display_name || '', topicId: (w.primary_topic?.id || '').split('/').pop() || '',
    copies: (w.locations || []).filter(l => l.is_oa && (l.pdf_url || l.landing_page_url)).map(l => ({ url: (l.pdf_url || l.landing_page_url)!, source: l.source?.display_name || new URL((l.pdf_url || l.landing_page_url)!).hostname, version: l.version === 'publishedVersion' ? 'Published version' : l.version === 'acceptedVersion' ? 'Accepted manuscript' : l.version === 'submittedVersion' ? 'Preprint' : 'Version not stated' })).filter((c, i, a) => a.findIndex(x => x.url === c.url) === i).slice(0, 6),
    refs: w.referenced_works_count || 0, abstract: abstractOf(w.abstract_inverted_index),
  }
}

// OpenAlex gives each connection a free daily budget (about 100 searches without a key; checked 22 Dec 2026).
// Every result is kept on this device, so repeating a search costs nothing and still works after the limit is reached.
const CACHE_KEY = 'eea-one-openalex-cache-v1'; const LIMIT_KEY = 'eea-one-openalex-limit'; const CACHE_MAX = 30
const cache = new Map<string, Page>()
function readStore(): Record<string, Page> { try { const v = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}'); return v && typeof v === 'object' ? v : {} } catch { return {} } }
function saved(url: string): Page | undefined { const p = readStore()[url]; return p && Array.isArray(p.papers) && typeof p.total === 'number' ? { ...p, cached: true } : undefined }
function keep(page: Page) {
  const all = readStore(); all[page.url] = page
  const urls = Object.keys(all).sort((a, b) => Date.parse(all[b].at) - Date.parse(all[a].at)).slice(0, CACHE_MAX)
  for (let n = urls.length; n > 0; n--) { try { localStorage.setItem(CACHE_KEY, JSON.stringify(Object.fromEntries(urls.slice(0, n).map(u => [u, all[u]])))); return } catch { /* full: keep fewer */ } }
}
/** When the daily limit resets, if it has been reached on this device; otherwise null. */
export function limitUntil(): Date | null { const t = Number(localStorage.getItem(LIMIT_KEY)); return t && t > Date.now() ? new Date(t) : null }
export class LimitError extends Error { until: Date; constructor(until: Date) { super('limit'); this.until = until } }
// Saved copies of the demo searches (Research desk examples and the Research assistant hand off), fetched once from
// OpenAlex and shipped with the app. Used only when the live call fails or the limit is reached, and always labelled.
type Bundle = { savedOn: string; pages: Record<string, Page>; institutions: (Facet & { works: number })[] }
let bundle: Promise<Bundle | null> | null = null
const loadBundle = () => bundle || (bundle = import('./saved-searches.json').then(m => (m.default || m) as unknown as Bundle).catch(() => null))
export async function savedCopy(url: string): Promise<Page | undefined> {
  const b = await loadBundle(); const p = b && b.pages[url]
  return p && Array.isArray(p.papers) ? { ...p, cached: false, savedOn: b!.savedOn } : undefined
}
/** Live first; if that fails (offline, busy, daily limit), fall back to the saved copy when this exact search has one. */
export async function fetchPage(url: string, signal?: AbortSignal, fresh = false): Promise<Page> {
  try { return await livePage(url, signal, fresh) } catch (e) {
    if (signal?.aborted || fresh) throw e
    const copy = await savedCopy(url); if (copy && !signal?.aborted) return copy
    throw e
  }
}
async function livePage(url: string, signal?: AbortSignal, fresh = false): Promise<Page> {
  if (signal?.aborted) throw new Error('aborted')
  const hit = fresh ? undefined : cache.get(url) || saved(url); if (hit) { cache.set(url, hit); return hit }
  const until = limitUntil(); if (until) throw new LimitError(until)
  const ctl = new AbortController(); const stop = window.setTimeout(() => ctl.abort(), 15000)
  signal?.addEventListener('abort', () => ctl.abort())
  try {
    const res = await fetch(url, { signal: ctl.signal })
    if (res.status === 429) {
      const secs = Number(res.headers.get('Retry-After'))
      if (secs > 120) { const t = Date.now() + secs * 1000; try { localStorage.setItem(LIMIT_KEY, String(t)) } catch { /* ignore */ } throw new LimitError(new Date(t)) }
      throw new Error('busy')
    }
    if (!res.ok) throw new Error(`http ${res.status}`)
    const d = await res.json() as { meta: { count: number }; results: Raw[] }
    if (!d || !d.meta || !Array.isArray(d.results)) throw new Error('malformed')
    const page: Page = { papers: d.results.map(toPaper), total: d.meta.count, url, at: new Date().toISOString() }
    cache.set(url, page); keep(page); return page
  } finally { window.clearTimeout(stop) }
}

// Ethiopian institutions with the most indexed works (resolved live, so ids are never hard coded).
export const INSTITUTIONS_URL = 'https://api.openalex.org/institutions?filter=country_code:et&sort=works_count:desc&per_page=25&select=id,display_name,works_count'
export async function fetchInstitutions(): Promise<(Facet & { works: number })[]> {
  try {
    const r = await fetch(INSTITUTIONS_URL); if (!r.ok) throw new Error('http')
    const d = await r.json() as { results: { id: string; display_name: string; works_count: number }[] }
    return d.results.map(x => ({ id: x.id.split('/').pop()!, name: x.display_name, works: x.works_count }))
  } catch (e) { const b = await loadBundle(); if (b && b.institutions.length) return b.institutions; throw e }
}

// ---------- other live indexes (all send CORS *; checked 22 Dec 2026) ----------
export type Hit = { title: string; url: string; year: string; venue: string }
export type IndexResult = { name: string; what: string; total: number; hits: Hit[]; url: string }
const tj = async (url: string, signal?: AbortSignal) => { const r = await fetch(url, { signal }); if (!r.ok) throw new Error('http'); return r.json() }
export async function otherIndexes(terms: string, signal?: AbortSignal): Promise<(IndexResult | null)[]> {
  const q = encodeURIComponent(terms)
  const jobs: Promise<IndexResult>[] = [
    tj(`https://api.crossref.org/works?query.bibliographic=${q}&rows=3&select=DOI,title,issued,container-title`, signal).then((d: { message: { 'total-results': number; items: { DOI: string; title?: string[]; issued?: { 'date-parts'?: number[][] }; 'container-title'?: string[] }[] } }) => ({ name: 'Crossref', what: 'DOI records from publishers', total: d.message['total-results'], url: `https://search.crossref.org/?q=${q}`, hits: d.message.items.map(i => ({ title: i.title?.[0] || 'Untitled', url: `https://doi.org/${i.DOI}`, year: String(i.issued?.['date-parts']?.[0]?.[0] ?? ''), venue: i['container-title']?.[0] || '' })) })),
    tj(`https://doaj.org/api/search/articles/${q}?pageSize=3`, signal).then((d: { total: number; results: { bibjson: { title: string; year?: string; journal?: { title?: string }; link?: { url: string }[] } }[] }) => ({ name: 'DOAJ', what: 'Vetted open access journals', total: d.total, url: `https://doaj.org/search/articles?source=%7B%22query%22%3A%7B%22query_string%22%3A%7B%22query%22%3A%22${q}%22%7D%7D%7D`, hits: d.results.map(r => ({ title: r.bibjson.title, url: r.bibjson.link?.[0]?.url || 'https://doaj.org', year: r.bibjson.year || '', venue: r.bibjson.journal?.title || '' })) })),
    tj(`https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${q}&format=json&pageSize=3`, signal).then((d: { hitCount: number; resultList: { result: { id: string; source: string; title: string; pubYear?: string; journalTitle?: string }[] } }) => ({ name: 'Europe PMC', what: 'Health, nutrition and agriculture', total: d.hitCount, url: `https://europepmc.org/search?query=${q}`, hits: d.resultList.result.map(r => ({ title: r.title, url: `https://europepmc.org/article/${r.source}/${r.id}`, year: r.pubYear || '', venue: r.journalTitle || '' })) })),
  ]
  const out = await Promise.allSettled(jobs)
  return out.map(o => o.status === 'fulfilled' ? o.value : null)
}

// ---------- later published version (Crossref) ----------
export const normTitle = (t: string) => t.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()
export function sameTitle(a: string, b: string) {
  const A = normTitle(a).split(' '), B = new Set(normTitle(b).split(' '))
  const hit = A.filter(w => B.has(w)).length
  return hit / Math.max(A.length, B.size) >= 0.85
}
export type Version = { found: false } | { found: true; journal: string; year: string; url: string }
export async function publishedVersion(p: Paper, signal?: AbortSignal): Promise<Version> {
  const d = await tj(`https://api.crossref.org/works?query.bibliographic=${encodeURIComponent(p.title)}&filter=type:journal-article&rows=5&select=DOI,title,issued,container-title`, signal) as { message: { items: { DOI: string; title?: string[]; issued?: { 'date-parts'?: number[][] }; 'container-title'?: string[] }[] } }
  const m = d.message.items.find(i => i.title?.[0] && sameTitle(p.title, i.title[0]) && i.DOI.toLowerCase() !== p.doi.toLowerCase() && i['container-title']?.[0])
  return m ? { found: true, journal: m['container-title']![0], year: String(m.issued?.['date-parts']?.[0]?.[0] ?? ''), url: `https://doi.org/${m.DOI}` } : { found: false }
}
