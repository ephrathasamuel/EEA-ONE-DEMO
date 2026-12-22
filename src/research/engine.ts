// EEA research engine: deterministic, offline, inspectable.
// Retrieval is BM25 over every passage of every publication, with a bilingual concept glossary.
// Answers are assembled from real passages (each claim is a quote with its page), numbers are
// checked against the cited text, and every answer carries an audit record of how it was built.
import { PUBLICATIONS, findAnswer, isAmharic, pubById, type Answer, type Bi } from './corpus'

export const ENGINE_VERSION = 'eea-engine 1.0 · corpus 2026-12-21'

export type Passage = { id: string; pub: string; section: string; secN: number; secTitle: string; page: number; kind: 'text' | 'finding' | 'limit'; text: string }

export const PASSAGES: Passage[] = PUBLICATIONS.flatMap(p => [
  ...p.sections.flatMap(s => s.body.map((text, k) => ({ id: `${p.id}:${s.id}:${k}`, pub: p.id, section: s.id, secN: s.n, secTitle: s.title.en, page: s.page, kind: 'text' as const, text }))),
  ...p.findings.map((text, k) => ({ id: `${p.id}:findings:${k}`, pub: p.id, section: 'findings', secN: 0, secTitle: 'Key findings', page: 1, kind: 'finding' as const, text })),
  ...p.limits.map((text, k) => ({ id: `${p.id}:limits:${k}`, pub: p.id, section: 'limits', secN: 0, secTitle: 'Limitations', page: 1, kind: 'limit' as const, text })),
])
export const passageById = (id: string) => PASSAGES.find(p => p.id === id)

// ---------- text processing ----------
const STOP = new Set('a an the of and or to in on for by with is are was were be been being it its this that these those what which who whom how why when where does do did doing has have had from at as than then more most less least about into over after before since will would can could should may might must not no nor our their there they them we you your i me my us very much many any some such per also only just so if but out up down off again further once here all both each few other own same too s t says say said tell show explain please eea research ethiopia ethiopian ethiopias'.split(' '))
export function stem(w: string) {
  let x = w.toLowerCase().replace(/[’']s$/, '')
  if (x.length > 3 && x.endsWith('s') && !x.endsWith('ss')) x = x.slice(0, -1)
  return x.slice(0, 6)
}
const words = (s: string) => s.toLowerCase().replace(/[’']/g, "'").match(/[a-z][a-z']*|\d+(?:[.,]\d+)*/g) ?? []
export const tokens = (s: string) => words(s).filter(w => !STOP.has(w) && !/^\d/.test(w)).map(stem)

// ---------- bilingual concept glossary ----------
export type Concept = { id: string; label: Bi; am: string[]; en: string[]; def: string }
export const GLOSSARY: Concept[] = [
  { id: 'inflation', label: { en: 'inflation', am: 'የዋጋ ግሽበት' }, am: ['ግሽበት', 'የዋጋ ንረት', 'ንረት'], en: ['inflation', 'prices', 'cost of living'], def: 'Inflation is how fast prices rise on average over a year. 18% inflation means what cost 100 birr last year costs about 118 birr now.' },
  { id: 'food', label: { en: 'food prices', am: 'የምግብ ዋጋ' }, am: ['ምግብ', 'እህል'], en: ['food', 'cereal', 'staple'], def: 'Food inflation tracks the price of food only. It matters most for poor households, who spend a large share of income on food.' },
  { id: 'price', label: { en: 'prices', am: 'ዋጋ' }, am: ['ዋጋ'], en: ['price', 'cost'], def: '' },
  { id: 'household', label: { en: 'households', am: 'ቤተሰቦች' }, am: ['ቤተሰብ', 'ሸማች', 'ነዋሪ'], en: ['household', 'consumer', 'families'], def: '' },
  { id: 'poor', label: { en: 'poor households', am: 'ድሃ ቤተሰቦች' }, am: ['ድሃ', 'ደሃ', 'ድህነት'], en: ['poorest', 'poor', 'poverty'], def: 'Income fifths (quintiles) split households into five equal groups from poorest to richest.' },
  { id: 'exchange', label: { en: 'exchange rate', am: 'የውጭ ምንዛሪ' }, am: ['ምንዛሪ', 'ብር'], en: ['exchange', 'birr', 'currency', 'pass through'], def: 'Pass through is the share of a change in the exchange rate that shows up in prices. 25% pass through means a 10% weaker birr raises consumer prices by about 2.5%.' },
  { id: 'debt', label: { en: 'public debt', am: 'የመንግሥት ዕዳ' }, am: ['ዕዳ', 'እዳ'], en: ['debt', 'borrowing', 'restructuring'], def: 'Debt service is the money paid each year on loans: interest plus repayments. It is often compared with export earnings, which bring the foreign currency to pay it.' },
  { id: 'fiscal', label: { en: 'government budget', am: 'የመንግሥት በጀት' }, am: ['በጀት', 'ፊስካል', 'ግብር', 'ታክስ'], en: ['fiscal', 'budget', 'revenue', 'spending', 'tax'], def: 'Fiscal space is the room a government has to spend more without putting its finances at risk.' },
  { id: 'credit', label: { en: 'credit and loans', am: 'ብድር' }, am: ['ብድር', 'ዋስትና'], en: ['credit', 'loan', 'collateral', 'bank'], def: 'Collateral is an asset a borrower pledges so the bank can recover the loan if it is not repaid.' },
  { id: 'women', label: { en: 'women led firms', am: 'በሴቶች የሚመሩ ድርጅቶች' }, am: ['ሴት', 'ሴቶች', 'ጾታ'], en: ['women', 'woman', 'gender', 'female'], def: '' },
  { id: 'firms', label: { en: 'businesses', am: 'ንግዶች' }, am: ['ንግድ', 'ድርጅት', 'ኩባንያ'], en: ['firms', 'business', 'enterprise'], def: '' },
  { id: 'jobs', label: { en: 'jobs', am: 'የሥራ ዕድል' }, am: ['ሥራ', 'ስራ', 'ሥራ አጥ', 'ስራ አጥ'], en: ['jobs', 'unemployment', 'employment', 'informal'], def: 'Unemployment counts people who want work and are looking but have none. Informal jobs are unregistered work without contracts or social protection.' },
  { id: 'youth', label: { en: 'young people', am: 'ወጣቶች' }, am: ['ወጣ'], en: ['youth', 'young'], def: '' },
  { id: 'skills', label: { en: 'skills', am: 'ክህሎት' }, am: ['ክህሎት', 'ሥልጠና', 'ስልጠና'], en: ['skills', 'training', 'tvet'], def: '' },
  { id: 'growth', label: { en: 'economic growth', am: 'የኢኮኖሚ ዕድገት' }, am: ['ዕድገት', 'እድገት', 'ኢኮኖሚ'], en: ['growth', 'gdp', 'services', 'construction', 'industry'], def: 'Real GDP growth measures how much more the economy produced than the year before, after removing price changes.' },
  { id: 'agri', label: { en: 'agriculture', am: 'ግብርና' }, am: ['ግብርና', 'ገበሬ', 'አርሶ አደር', 'እርሻ', 'ምርት'], en: ['agriculture', 'farmers', 'farm', 'yields', 'harvest', 'crop'], def: 'Yield is output per hectare of land, for example quintals of teff per hectare.' },
  { id: 'teff', label: { en: 'teff', am: 'ጤፍ' }, am: ['ጤፍ'], en: ['teff'], def: '' },
  { id: 'fertilizer', label: { en: 'fertilizer', am: 'ማዳበሪያ' }, am: ['ማዳበሪያ', 'ግብዓት'], en: ['fertilizer', 'inputs', 'extension'], def: 'Extension services are advisers who visit farmers to share farming methods.' },
  { id: 'weather', label: { en: 'rain and drought', am: 'ዝናብና ድርቅ' }, am: ['ዝናብ', 'ድርቅ', 'የአየር ንብረት'], en: ['rainfall', 'rains', 'weather', 'drought', 'insurance'], def: '' },
  { id: 'subsidy', label: { en: 'subsidies', am: 'ድጎማ' }, am: ['ድጎማ'], en: ['subsidy', 'subsidies', 'subsidized'], def: 'A subsidy lowers the price of a good for everyone who buys it, so richer buyers who buy more also gain more.' },
  { id: 'cash', label: { en: 'cash transfers', am: 'የጥሬ ገንዘብ ድጋፍ' }, am: ['ጥሬ ገንዘብ', 'ዝውውር', 'ድጋፍ'], en: ['cash', 'transfers', 'targeted', 'support'], def: 'A targeted cash transfer pays money directly to households chosen as eligible, usually the poorest.' },
  { id: 'wheat', label: { en: 'wheat and bread', am: 'ስንዴና ዳቦ' }, am: ['ስንዴ', 'ዳቦ'], en: ['wheat', 'bread', 'bakery'], def: '' },
  { id: 'trade', label: { en: 'exports and imports', am: 'ኤክስፖርትና ገቢ ዕቃ' }, am: ['ኤክስፖርት', 'ወደ ውጭ', 'ገቢ ዕቃ', 'ቡና', 'ሐዋላ'], en: ['export', 'import', 'coffee', 'remittance'], def: '' },
  { id: 'outlook', label: { en: 'outlook', am: 'ትንበያ' }, am: ['ትንበያ', 'የወደፊት', 'ወደፊት'], en: ['outlook', 'expect', 'forecast', 'risks'], def: '' },
]

export function concepts(q: string): Concept[] {
  const low = q.toLowerCase(); const st = new Set(tokens(q))
  return GLOSSARY.filter(c => c.am.some(a => q.includes(a)) || c.en.some(e => e.includes(' ') ? low.includes(e) : st.has(stem(e))))
}

// ---------- BM25 index ----------
const K1 = 1.2, B = 0.75
const DOCS = PASSAGES.map(p => tokens(p.text + ' ' + p.secTitle))
const AVG = DOCS.reduce((s, d) => s + d.length, 0) / DOCS.length
const DF = new Map<string, number>()
DOCS.forEach(d => new Set(d).forEach(t => DF.set(t, (DF.get(t) ?? 0) + 1)))
const idf = (t: string) => { const n = DF.get(t) ?? 0; return Math.log(1 + (PASSAGES.length - n + 0.5) / (n + 0.5)) }

export type Hit = { p: Passage; score: number; matched: string[] }
function bm25(terms: Map<string, number>, pubHint?: string): Hit[] {
  return PASSAGES.map((p, i) => {
    const d = DOCS[i]; const tf = new Map<string, number>(); d.forEach(t => tf.set(t, (tf.get(t) ?? 0) + 1))
    let score = 0; const matched: string[] = []
    terms.forEach((w, t) => { const f = tf.get(t); if (!f) return; matched.push(t); score += w * idf(t) * (f * (K1 + 1)) / (f + K1 * (1 - B + B * d.length / AVG)) })
    if (pubHint && p.pub === pubHint && score > 0) score *= 1.15
    if (p.kind === 'limit') score *= 0.6
    if (p.section === 'data') score *= 0.7
    return { p, score: Math.round(score * 1000) / 1000, matched }
  }).filter(h => h.score > 0).sort((a, b) => b.score - a.score || a.p.id.localeCompare(b.p.id))
}

// ---------- number check: every figure must trace to the cited text ----------
export type NumCheck = { value: string; status: 'source' | 'rounded' | 'computed' | 'unmatched'; how?: string }
// period labels such as Q1, 2025/26 or 2022 to 2025 name a time, not a quantity
const unlabel = (s: string) => s.replace(/\bQ\d\b/g, ' ').replace(/\b\d{4}\/\d{2}\b/g, ' ')
const nums = (s: string) => (unlabel(s).match(/\d+(?:[.,]\d+)*/g) ?? []).map(x => x.replace(/,(?=\d{3}\b)/g, '')).filter(x => x.length)
export function checkNumbers(text: string, sourceText: string): NumCheck[] {
  const src = [...new Set(nums(sourceText))]
  const sentences = sourceText.split(/(?<=[.!?])\s+/).map(x => nums(x))
  return [...new Set(nums(text))].map(v => {
    if (src.includes(v)) return { value: v, status: 'source' as const }
    const n = Number(v)
    const pct = src.find(x => Math.abs(Number(x) - n * 100) < 1e-9)
    if (pct && n < 1) return { value: v, status: 'source' as const, how: `${v} = ${pct}%` }
    const near = src.find(x => x.includes('.') && Math.round(Number(x)) === n)
    if (near) return { value: v, status: 'rounded' as const, how: `rounded from ${near}` }
    for (const ss of sentences) for (const a of ss) for (const b of ss) {
      if (a === b) continue
      if (Math.abs(Math.round((Number(a) - Number(b)) * 10) / 10 - n) < 1e-9) return { value: v, status: 'computed' as const, how: `${a} − ${b}` }
    }
    return { value: v, status: 'unmatched' as const }
  })
}

// ---------- curated evidence relations (reviewed links between a claim and passages) ----------
export type Relation = 'supports' | 'qualifies' | 'contrasts'
export type Claim = { id: string; claim: Bi; links: { p: string; rel: Relation; note: string }[] }
export const CLAIMS: Claim[] = [
  { id: 'cash', claim: { en: 'Targeted cash transfers protect poor households better than general subsidies.', am: 'ያነጣጠረ የጥሬ ገንዘብ ድጋፍ ከአጠቃላይ ድጎማ የተሻለ ድሃ ቤተሰቦችን ይጠብቃል።' }, links: [
    { p: 'food:helps:0', rel: 'supports', note: 'Transfers reached 71% of eligible households; subsidies spread to middle income groups.' },
    { p: 'subsidy:who:0', rel: 'supports', note: 'Only 28% of subsidy value reached the poorest two fifths.' },
    { p: 'subsidy:prices:1', rel: 'qualifies', note: 'Subsidy relief arrived in three weeks, faster than new transfer enrolment.' },
    { p: 'subsidy:compare:1', rel: 'qualifies', note: 'A short subsidy while transfer lists expand was cheapest of all.' },
    { p: 'subsidy:prices:0', rel: 'contrasts', note: 'The subsidy did hold bread prices about 9% lower during the spike.' },
  ] },
  { id: 'easing', claim: { en: 'Inflation is easing for households.', am: 'የዋጋ ግሽበት ለቤተሰቦች እየቀለለ ነው።' }, links: [
    { p: 'qmu:prices:0', rel: 'supports', note: 'Headline inflation fell from 19.6% to 17.8%.' },
    { p: 'qmu:prices:1', rel: 'contrasts', note: 'Food inflation stayed at 21.4%, above headline.' },
    { p: 'food:who:0', rel: 'qualifies', note: 'The poorest spend 58% of income on food, so food prices dominate their cost of living.' },
    { p: 'qmu:outlook:1', rel: 'qualifies', note: 'Short rains and fuel import costs could reverse the trend.' },
  ] },
  { id: 'fert', claim: { en: 'Raising the fertilizer subsidy is the best way to raise farm output.', am: 'የማዳበሪያ ድጎማን መጨመር የእርሻ ምርትን ለማሳደግ ምርጡ መንገድ ነው።' }, links: [
    { p: 'agri:yields:1', rel: 'contrasts', note: 'Late fertilizer added only 4%: timing matters more than quantity.' },
    { p: 'agri:policy:0', rel: 'contrasts', note: 'Fixing the delivery calendar raises output more cheaply than a bigger subsidy.' },
    { p: 'agri:yields:0', rel: 'qualifies', note: 'Timely fertilizer with extension raised yields about 21%.' },
    { p: 'agri:weather:0', rel: 'qualifies', note: 'Rainfall explains about half of the yield swings.' },
    { p: 'see:growth:1', rel: 'qualifies', note: 'Agriculture grew 2.3%, held back by late rains.' },
  ] },
  { id: 'broad', claim: { en: 'Ethiopia\'s growth is broad based.', am: 'የኢትዮጵያ ዕድገት ሁሉንም ዘርፎች ያካተተ ነው።' }, links: [
    { p: 'qmu:overview:0', rel: 'supports', note: 'Growth indicators were steady through the quarter.' },
    { p: 'see:growth:0', rel: 'qualifies', note: 'Services and construction delivered most of the 7.1%.' },
    { p: 'see:growth:1', rel: 'contrasts', note: 'Agriculture grew only 2.3%.' },
    { p: 'see:jobs:0', rel: 'contrasts', note: 'Most new jobs are informal; urban youth unemployment is 23%.' },
  ] },
  { id: 'fxprices', claim: { en: 'The exchange rate reform pushed consumer prices up sharply.', am: 'የውጭ ምንዛሪ ማሻሻያው የሸማቾችን ዋጋ በከፍተኛ ሁኔታ አሳድጓል።' }, links: [
    { p: 'fx:results:0', rel: 'qualifies', note: 'Import prices absorbed about 60%, consumer prices only about 25%.' },
    { p: 'qmu:external:0', rel: 'contrasts', note: 'Import price growth slowed from 15% to 6% a quarter.' },
    { p: 'fx:results:1', rel: 'qualifies', note: 'Pass through falls by a third once the parallel gap closes.' },
    { p: 'fx:policy:0', rel: 'supports', note: 'Second round effects are a real risk without a stable rate.' },
  ] },
  { id: 'womenrisk', claim: { en: 'Women led firms get less credit because they are riskier borrowers.', am: 'በሴቶች የሚመሩ ድርጅቶች ያነሰ ብድር የሚያገኙት የበለጠ አደገኛ ተበዳሪዎች ስለሆኑ ነው።' }, links: [
    { p: 'credit:gap:0', rel: 'contrasts', note: 'Women led firms repay 94% against 91% for men led firms.' },
    { p: 'credit:gap:1', rel: 'contrasts', note: 'Rejections mostly cite land or building collateral.' },
    { p: 'credit:works:0', rel: 'contrasts', note: 'Accepting movable collateral raised approvals 18% with no rise in arrears.' },
  ] },
]

// ---------- the pipeline ----------
export type Step = { label: string; detail: string }
export type Result = {
  query: string; lang: 'en' | 'am'; understood: Concept[]; terms: string[]
  decision: 'reviewed' | 'assembled' | 'abstain'; reason?: 'forecast' | 'thin' | 'empty'
  reviewed: Answer | null; related: Answer | null; quotedFigures: boolean; claims: Hit[]; extra: Hit[]; nearest: Hit[]; limits: Passage[]; coverage: number
  evidence: { claim: Claim; hits: { p: Passage; rel: Relation; note: string }[] } | null
  numbers: NumCheck[]; steps: Step[]; audit: Record<string, unknown>
}

const FORECAST = /\b(next (week|month)|tomorrow|tonight|this weekend)\b|በሚቀጥለው ሳምንት|ነገ /i
const jacc = (a: string[], b: string[]) => { const A = new Set(a), Bs = new Set(b); let n = 0; A.forEach(x => { if (Bs.has(x)) n++ }); return n / Math.max(1, new Set([...a, ...b]).size) }

export function analyze(query: string, pubHint?: string): Result {
  const q = query.trim().slice(0, 300); const lang = isAmharic(q) ? 'am' : 'en'
  const understood = concepts(q)
  const own = [...new Set(tokens(q))]
  const terms = new Map<string, number>(); own.forEach(t => terms.set(t, 1))
  understood.forEach(c => c.en.forEach(e => tokens(e).forEach(t => { if (!terms.has(t)) terms.set(t, 0.6) })))
  const hits = bm25(terms, pubHint)
  const cand = findAnswer(q, pubHint)
  const exactQ = (a: Answer) => [a.q.en, a.q.am].some(x => x.toLowerCase().replace(/[?.!]/g, '').trim() === q.toLowerCase().replace(/[?.!]/g, '').trim())
  const reviewed = cand && exactQ(cand) ? cand : null
  // a loose match is offered as a related prepared answer, never shown as the reviewed answer to this question
  const related = !reviewed && cand && hits.slice(0, 3).some(h => cand.cites.some(c => c.pub === h.p.pub && c.section === h.p.section)) ? cand : null

  // what share of the question's content does the best evidence cover?
  const need = lang === 'am' ? understood.map(c => c.id) : own
  const covers = (h: Hit) => lang === 'am'
    ? understood.filter(c => c.en.some(e => tokens(e).some(t => h.matched.includes(t)))).length
    : own.filter(t => h.matched.includes(t) || understood.some(c => c.en.some(e => tokens(e).includes(t)) && c.en.some(e => tokens(e).some(x => h.matched.includes(x))))).length
  const top = hits.slice(0, 6); const best = top.reduce((m, h) => Math.max(m, covers(h)), 0)
  const coverage = need.length ? Math.round(best / need.length * 100) / 100 : 0

  // pick diverse claims: strong, at most two per publication, no near duplicates, sections before summaries
  const claims: Hit[] = []
  const strong = hits.filter(h => h.score >= (hits[0]?.score ?? 0) * 0.42 && h.p.kind !== 'limit')
  for (const h of [...strong.filter(h => h.p.kind === 'text'), ...strong.filter(h => h.p.kind === 'finding')]) {
    if (claims.length >= 4) break
    if (claims.filter(c => c.p.pub === h.p.pub).length >= 2) continue
    if (claims.some(c => jacc(tokens(c.p.text), tokens(h.p.text)) > 0.38)) continue
    claims.push(h)
  }

  let decision: Result['decision']; let reason: Result['reason']
  if (FORECAST.test(q)) { decision = 'abstain'; reason = 'forecast' }
  else if (reviewed) decision = 'reviewed'
  else if (!hits.length) { decision = 'abstain'; reason = 'empty' }
  else if (coverage < 0.5 || (hits[0].score < 2.2)) { decision = 'abstain'; reason = 'thin' }
  else decision = 'assembled'

  // a reviewed answer never hides stronger evidence elsewhere in the collection
  const extra: Hit[] = []
  if (decision === 'reviewed' && reviewed) for (const h of hits) {
    if (extra.length >= 2 || h.score < hits[0].score * 0.5) break
    if (h.p.kind !== 'text' || reviewed.cites.some(c => c.pub === h.p.pub && c.section === h.p.section) || extra.some(e => e.p.pub === h.p.pub && e.p.section === h.p.section)) continue
    extra.push(h)
  }
  const usedPubs = [...new Set((decision === 'reviewed' ? [...reviewed!.cites.map(c => c.pub), ...extra.map(e => e.p.pub)] : claims.map(c => c.p.pub)))]
  const limits = decision === 'abstain' ? [] : PASSAGES.filter(p => p.kind === 'limit' && usedPubs.includes(p.pub))

  // evidence map: the reviewed claim whose passages the search found most strongly
  const rank = new Map(hits.map(h => [h.p.id, h.score]))
  let evidence: Result['evidence'] = null
  if (decision !== 'abstain' || reason === 'thin') {
    let bestC: Claim | null = null, bestS = 0
    for (const c of CLAIMS) { const found = c.links.filter(l => rank.has(l.p)); const s = found.reduce((m, l) => m + (rank.get(l.p) ?? 0), 0); if (found.length >= 2 && s > bestS) { bestS = s; bestC = c } }
    if (bestC && decision !== 'abstain') evidence = { claim: bestC, hits: bestC.links.map(l => ({ p: passageById(l.p)!, rel: l.rel, note: l.note })).filter(x => x.p) }
  }

  // numbers: reviewed answers are checked against the sections they cite; assembled claims are quotes
  let numbers: NumCheck[] = []
  if (decision === 'reviewed' && reviewed) {
    const src = reviewed.cites.map(c => pubById(c.pub)?.sections.find(s => s.id === c.section)?.body.join(' ') ?? '').join(' ')
    const tableText = reviewed.table ? reviewed.table.rows.flat().join(' ') : ''
    numbers = checkNumbers(reviewed.econ.en + ' ' + reviewed.simple.en, src + ' ' + tableText)
  }
  // assembled answers quote passages word for word, so their figures are copied, not recalculated: say so instead of checking text against itself
  const quotedFigures = decision === 'assembled' && claims.some(c => /\d/.test(c.p.text))

  const pubsSearched = new Set(PASSAGES.map(p => p.pub)).size
  const steps: Step[] = [
    { label: 'Understood', detail: understood.length ? understood.map(c => c.label.en).join(', ') : own.join(', ') || 'no content words' },
    { label: 'Searched', detail: `${PASSAGES.length} passages in the ${pubsSearched} EEA publications in this demo collection, BM25 ranking. Not a literature review` },
    { label: 'Kept', detail: decision === 'abstain' ? 'no passage covered enough of the question' : (n => `${n} ${n === 1 ? 'passage' : 'passages'}, coverage ${Math.round(coverage * 100)}%`)(decision === 'reviewed' ? reviewed!.cites.length + extra.length : claims.length) },
    { label: 'Checked', detail: numbers.length ? `${numbers.filter(n => n.status !== 'unmatched').length} of ${numbers.length} figures traced to the source text` : quotedFigures ? 'figures are quoted word for word from the passages, not recalculated' : 'no figures to check' },
    { label: decision === 'abstain' ? 'Declined' : 'Answered', detail: decision === 'reviewed' ? 'editor reviewed answer, sources attached' : decision === 'assembled' ? 'assembled from quoted passages, not editor reviewed' : reason === 'forecast' ? 'asks for a forecast EEA does not publish' : 'evidence too thin to answer honestly' },
  ]

  const audit = {
    engine: ENGINE_VERSION, query: q, language: lang,
    concepts: understood.map(c => c.id), query_terms: Object.fromEntries(terms),
    retrieval: { method: 'BM25', k1: K1, b: B, passages_indexed: PASSAGES.length, top: hits.slice(0, 8).map(h => ({ id: h.p.id, score: h.score, matched: h.matched })) },
    coverage, threshold: { coverage: 0.5, min_score: 2.2 },
    decision, reason: reason ?? null, related_prepared_answer: related?.id ?? null, figures: decision === 'assembled' ? (quotedFigures ? 'quoted word for word' : 'none') : 'checked against cited sections',
    answer_sources: decision === 'reviewed' ? [...reviewed!.cites.map(c => `${c.pub}:${c.section}`), ...extra.map(e => e.p.id)] : claims.map(c => c.p.id),
    numbers, evidence_claim: evidence?.claim.id ?? null,
  }
  return { query: q, lang, understood, terms: [...terms.keys()], decision, reason, related, quotedFigures, reviewed: decision === 'reviewed' ? reviewed : null, claims: decision === 'assembled' ? claims : [], extra, nearest: decision === 'abstain' && reason !== 'forecast' ? hits.filter(h => h.p.kind !== 'limit').slice(0, 2) : [], limits, coverage, evidence, numbers, steps, audit }
}

// ---------- briefs for different readers: same evidence, different framing ----------
export type Audience = 'minister' | 'journalist' | 'student'
export function brief(r: Result, aud: Audience): { title: string; blocks: { h: string; items: string[] }[]; text: string } {
  const src: Passage[] = r.decision === 'reviewed' && r.reviewed
    ? [...r.reviewed.cites.flatMap(c => PASSAGES.filter(p => p.pub === c.pub && p.section === c.section)), ...r.extra.map(e => e.p)]
    : r.claims.map(c => c.p)
  const cite = (p: Passage) => { const pub = pubById(p.pub)!; return `${pub.title.en} (${pub.code}, ${pub.date}), ${p.secN ? '§' + p.secN + ', ' : ''}p. ${p.page}` }
  const pubs = [...new Set(src.map(p => p.pub))].map(id => pubById(id)!)
  const limits = r.limits.map(l => l.text)
  const rel = r.evidence ? r.evidence.hits.filter(h => h.rel !== 'supports').map(h => h.note) : []
  const options = src.concat(r.evidence?.hits.map(h => h.p) ?? []).filter((p, i, a) => a.findIndex(x => x.id === p.id) === i && /policy|helps|works|compare|outlook/.test(p.section)).map(p => p.text)
  let title = '', blocks: { h: string; items: string[] }[] = []
  const key = r.decision === 'reviewed' && r.reviewed ? r.reviewed.econ.en : src[0]?.text ?? ''
  if (aud === 'minister') {
    title = 'Briefing note: ' + r.query
    blocks = [
      { h: 'Key message', items: [key] },
      { h: 'What the evidence shows', items: src.slice(0, 4).map(p => `${p.text} [${cite(p)}]`) },
      { h: 'Options to consider', items: options.filter(o => !src.slice(0, 4).some(p => p.text === o)).length ? options.filter(o => !src.slice(0, 4).some(p => p.text === o)).slice(0, 3) : ['The cited publications do not set out policy options on this question. Ask the research team for a policy note.'] },
      { h: 'How sure we are', items: [...limits, ...rel].slice(0, 4) },
    ]
  } else if (aud === 'journalist') {
    title = pubs[0] ? pubs[0].lead.en : r.query
    const quotable = src.filter(p => /\d/.test(p.text)).slice(0, 4)
    blocks = [
      { h: 'Numbers you can quote', items: quotable.map(p => `${p.text} (Source: Ethiopian Economics Association, ${cite(p)})`) },
      { h: 'Context', items: src.filter(p => !quotable.includes(p)).slice(0, 2).map(p => p.text).concat(rel.slice(0, 2)) },
      { h: 'Caveats to report', items: limits.length ? limits : ['See the publication for methods and limits.'] },
    ]
  } else {
    title = 'In plain words: ' + r.query
    blocks = [
      { h: 'The short answer', items: [r.decision === 'reviewed' && r.reviewed ? r.reviewed.simple.en : pubs[0]?.lead.en ?? key] },
      { h: 'Words to know', items: r.understood.filter(c => c.def).slice(0, 3).map(c => `${c.label.en[0].toUpperCase() + c.label.en.slice(1)}: ${c.def}`) },
      { h: 'Where it comes from', items: src.slice(0, 3).map(p => `${p.text} [${cite(p)}]`) },
      { h: 'Read next', items: pubs.map(p => `${p.title.en} (${p.series})`) },
    ]
  }
  blocks = blocks.filter(b => b.items.length)
  const text = [title, '', ...blocks.flatMap(b => [b.h.toUpperCase(), ...b.items.map(i => '• ' + i), '']), 'Prepared with the EEA Research Companion from EEA publications. Demo corpus, illustrative figures.'].join('\n')
  return { title, blocks, text }
}
