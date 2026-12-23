import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, BookOpen, Check, ChevronDown, ChevronRight, ClipboardList, Copy, Database, Download, ExternalLink, FileSearch, Globe, History, Library, ListChecks, Plus, Quote, RefreshCw, Search, ShieldAlert, Trash2, Unlock, X } from 'lucide-react'
import { Badge, PageHead, Sheet, downloadCSV, toast } from '../App'
import { UiSelect } from '../UiSelect'
import { useDemo } from '../state/store'
import { analyze, type Passage } from '../research/engine'
import { pubById } from '../research/corpus'
import { LimitError, DEFAULT_FILTERS, STATUS_LABEL, buildUrl, fetchInstitutions, fetchPage, keywords, otherIndexes, publishedVersion, trailUrl, type Facet, type Filters, type IndexResult, type Page, type Paper, type Version } from './openalex'
import { CHECKED_ON, DATASETS, SEARCH_LINKS, STAGES, TOPICS, WORKFLOW, type Topic } from './library'

// ---------- saved state ----------
const KEY = 'eea-one-desk-v1'
export type Decision = 'include' | 'maybe' | 'exclude'
export type Row = { id: string; title: string; year: number | null; authors: string; venue: string; status: string; link: string; cites: number; setting: string; data: string; method: string; finding: string; limits: string; decision: Decision; reason: string; added: string }
export type LogEntry = { at: string; source: string; query: string; terms: string; filters: string; count: number | null; url: string; translated?: boolean; exact?: Record<string, string | boolean>; relaxed?: boolean }
export type Saved = { id: string; q: string; terms: string; f: Filters; total: number; ids: string[]; at: string; checked?: string; fresh?: number; freshTitles?: string[] }
type Store = { table: Row[]; log: LogEntry[]; done: number[]; saved: Saved[]; plan: Record<string, string> }
const EMPTY: Store = { table: [], log: [], done: [], saved: [], plan: {} }
function load(): Store {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null')
    if (!v || typeof v !== 'object') return EMPTY
    const okDate = (x: unknown) => typeof x === 'string' && !isNaN(Date.parse(x))
    return { table: Array.isArray(v.table) ? v.table.filter((r: Row) => r && typeof r.id === 'string' && typeof r.title === 'string').map((r: Row) => ({ ...r, setting: r.setting || '', data: r.data || '', method: r.method || '', finding: r.finding || '', limits: r.limits || '', reason: r.reason || '', authors: r.authors || '', status: r.status || '', link: r.link || '', decision: ['include', 'maybe', 'exclude'].includes(r.decision) ? r.decision : 'maybe', cites: Number(r.cites) || 0 })) : [], log: Array.isArray(v.log) ? v.log.filter((l: LogEntry) => l && okDate(l.at) && typeof l.source === 'string').map((l: LogEntry) => ({ ...l, terms: String(l.terms ?? ''), filters: String(l.filters ?? ''), url: String(l.url ?? '') })) : [], done: Array.isArray(v.done) ? v.done.filter((n: unknown) => typeof n === 'number') : [], saved: Array.isArray(v.saved) ? v.saved.filter((x: Saved) => x && typeof x.id === 'string' && okDate(x.at) && x.f && Array.isArray(x.ids)) : [], plan: v.plan && typeof v.plan === 'object' ? v.plan : {} }
  } catch { return EMPTY }
}
function useStore(): [Store, (f: (s: Store) => Store) => void] {
  const [s, set] = useState<Store>(load)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* storage full or blocked */ } }, [s])
  return [s, f => set(prev => f(prev))]
}

const METHODS = ['Randomized trial', 'Natural experiment', 'Difference in differences', 'Instrumental variables', 'Regression discontinuity', 'Panel with fixed effects', 'Matching', 'Cross section regression', 'Descriptive', 'Qualitative', 'Model or simulation', 'Review or synthesis']
// The question a senior referee asks of each design (DIME handbook, Bellemare). Not a ranking.
const ASK: Record<string, string> = {
  'Randomized trial': 'Was attrition balanced, and were there spillovers between groups?',
  'Natural experiment': 'Why was exposure as good as random? What else changed at the same time?',
  'Difference in differences': 'Were trends parallel before treatment? Was timing staggered?',
  'Instrumental variables': 'Can the instrument affect the outcome through any other channel? Is it strong?',
  'Regression discontinuity': 'Could people sort around the cutoff? Is the result robust to bandwidth?',
  'Panel with fixed effects': 'What varies over time within a unit that is not controlled for?',
  'Matching': 'What unobserved difference could drive both selection and outcome?',
  'Cross section regression': 'This shows association. What would make it causal, and is that shown?',
  'Descriptive': 'Is the sample representative of the population the claim is about?',
  'Qualitative': 'How were cases chosen, and could the findings travel to other settings?',
  'Model or simulation': 'Which assumptions drive the result, and are they tested against data?',
  'Review or synthesis': 'What was the search date and inclusion rule? Which studies could be missing?',
}

type Tab = 'find' | 'workflow' | 'library' | 'data' | 'plan' | 'table' | 'log'
const fmtDay = (iso: string) => isNaN(Date.parse(iso)) ? 'an earlier date' : new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
const sourceOf = (pg: Page, live: string) => pg.savedOn ? `${live}, saved copy from ${fmtDay(pg.savedOn)}` : live
const fmtTime = (iso: string) => isNaN(Date.parse(iso)) ? 'unknown time' : new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
const filterText = (f: Filters) => [f.sort === 'cited' ? 'most cited' : f.sort === 'recent' ? 'newest' : 'relevance', f.aboutEthiopia && 'about Ethiopia', f.ethiopianAuthors && 'Ethiopian authors', f.openOnly && 'free full text only', f.from && `from ${f.from}`].filter(Boolean).join(', ')

export function ResearchDesk() {
  const { state } = useDemo(); const am = state.lang === 'am'; const T = (en: string, a: string) => am ? a : en
  const [sp, setSp] = useSearchParams(); const tab = (sp.get('tab') as Tab) || 'find'
  const [store, update] = useStore()
  const [stage, setStage] = useState<string>('all')
  const go = (t: Tab, extra?: Record<string, string>) => { const n = new URLSearchParams(sp); n.set('tab', t); Object.entries(extra || {}).forEach(([k, v]) => n.set(k, v)); setSp(n, { replace: true }); window.scrollTo?.({ top: 0 }) }
  const addRow = (p: Paper) => update(s => s.table.some(r => r.id === p.id) ? s : { ...s, table: [...s.table, { id: p.id, title: p.title, year: p.year, authors: p.authors.join(', ') + (p.moreAuthors ? ` and ${p.moreAuthors} more` : ''), venue: p.venue, status: STATUS_LABEL[p.status], link: p.link, cites: p.cites, setting: '', data: '', method: '', finding: '', limits: '', decision: 'maybe', reason: '', added: new Date().toISOString() }] })
  const log = (e: LogEntry) => update(s => ({ ...s, log: [e, ...s.log].slice(0, 200) }))
  const sources = STAGES.reduce((n, s) => n + s.items.length, 0)
  const tabs: [Tab, string, React.ElementType, number?][] = [['find', T('Find research', 'ጥናት ፈልግ'), Search], ['workflow', T('Senior workflow', 'የልምድ ባለሙያ ሂደት'), ListChecks], ['library', T('Source library', 'የምንጮች ቤተ መጻሕፍት'), Library], ['data', T('Data finder', 'መረጃ ፈላጊ'), Database], ['plan', T('Project plan', 'የፕሮጀክት ዕቅድ'), ClipboardList], ['table', T('Evidence table', 'የማስረጃ ሰንጠረዥ'), FileSearch, store.table.length], ['log', T('Search log', 'የፍለጋ መዝገብ'), History, store.log.length]]
  return <div className="page deskpage">
    <PageHead title={T('Research desk', 'የጥናት ዴስክ')} sub={T('From the first question to the policy brief. EEA research first, then the world\u2019s: live papers with citation trails, the right Ethiopian sources for every stage, and a record of every search so the work can be repeated.', 'ከመጀመሪያው ጥያቄ እስከ የፖሊሲ ማስታወሻ። መጀመሪያ የEEA ጥናቶች፣ ከዚያ የዓለም ጥናቶች።')} />
    <div className="deskstats">
      <div><b>250M+</b><small>{T('papers searchable live', 'በቀጥታ የሚፈለጉ ጥናቶች')}</small></div>
      <div><b>{sources}</b><small>{T('sources in', 'ምንጮች በ')} {STAGES.length} {T('stages, links checked', 'ደረጃዎች')}</small></div>
      <div><b>{DATASETS.length}</b><small>{T('Ethiopia datasets', 'የኢትዮጵያ መረጃ ስብስቦች')}</small></div>
      <div><b>{store.table.length} · {store.log.length}</b><small>{T('saved papers · searches', 'የተቀመጡ ጥናቶች · ፍለጋዎች')}</small></div>
    </div>
    <nav className="desktabs" aria-label="Research desk sections">{tabs.map(([id, label, Icon, n]) => <button key={id} type="button" aria-current={tab === id ? 'page' : undefined} className={tab === id ? 'on' : ''} onClick={() => go(id)}><Icon size={16} /><span>{label}</span>{n ? <em>{n}</em> : null}</button>)}</nav>
    {tab === 'find' && <FindTab store={store} addRow={addRow} log={log} openTable={() => go('table')} save={sv => update(s => ({ ...s, saved: [sv, ...s.saved.filter(x => x.id !== sv.id)].slice(0, 30) }))} />}
    {tab === 'plan' && <PlanTab plan={store.plan} set={(k, v) => update(s => ({ ...s, plan: { ...s.plan, [k]: v } }))} />}
    {tab === 'workflow' && <WorkflowTab done={store.done} toggle={n => update(s => ({ ...s, done: s.done.includes(n) ? s.done.filter(x => x !== n) : [...s.done, n] }))} openStage={id => { setStage(id); go('library') }} openFind={() => go('find')} />}
    {tab === 'library' && <LibraryTab stage={stage} setStage={setStage} q={sp.get('q') || ''} log={log} />}
    {tab === 'data' && <DataTab q={sp.get('q') || ''} log={log} />}
    {tab === 'table' && <TableTab rows={store.table} log={store.log} set={rows => update(s => ({ ...s, table: rows }))} openFind={() => go('find')} />}
    {tab === 'log' && <LogTab log={store.log} clear={() => update(s => ({ ...s, log: [] }))} saved={store.saved} setSaved={sv => update(s => ({ ...s, saved: sv }))} open={sv => { const n = new URLSearchParams(); n.set('tab', 'find'); n.set('q', sv.q); setSp(n, { replace: true }) }} />}
    <p className="deskfoot">{T('Links and access details checked on', 'አገናኞቹ የተረጋገጡበት ቀን')} {CHECKED_ON}. {T('Live search uses OpenAlex, an open index. Outside papers are not reviewed by EEA.', 'የውጭ ጥናቶች በEEA አልተገመገሙም።')}</p>
  </div>
}

// ---------- Find ----------
function FindTab({ store, addRow, log, openTable, save }: { store: Store; addRow: (p: Paper) => void; log: (e: LogEntry) => void; openTable: () => void; save: (s: Saved) => void }) {
  const [insts, setInsts] = useState<(Facet & { works: number })[]>([])
  const [others, setOthers] = useState<(IndexResult | null)[] | null>(null)
  useEffect(() => { fetchInstitutions().then(setInsts).catch(() => setInsts([])) }, [])
  const [sp, setSp] = useSearchParams()
  const [q, setQ] = useState(sp.get('q') || '')
  const [f, setF] = useState<Filters>(DEFAULT_FILTERS)
  const [res, setRes] = useState<{ q: string; terms: string; translated: boolean; page: Page; f: Filters; n: number; relaxed: boolean } | null>(null)
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(''); const [limitAt, setLimitAt] = useState<Date | null>(null)
  const [eea, setEea] = useState<Passage[]>([])
  const [trail, setTrail] = useState<{ stack: { p: Paper; dir: 'citedBy' | 'refs' }[] } | null>(null)
  const ctl = useRef<AbortController | null>(null); const gen = useRef(0); const lastQ = useRef(sp.get('q') || '')
  const saved = useMemo(() => new Set(store.table.map(r => r.id)), [store.table])
  const run = async (text: string, filters: Filters, n = 1) => {
    const t = text.trim(); if (!t && !filters.inst && !filters.topic) return
    const kw = keywords(t)
    if (!kw.terms && !filters.inst && !filters.topic) { ctl.current?.abort(); gen.current++; setBusy(false); setErr('empty'); setRes(null); setEea([]); setOthers(null); return }
    if (n === 1) lastQ.current = t
    const my = ++gen.current
    if (n === 1 && kw.terms) { const r = analyze(t); setEea([...r.claims, ...r.extra, ...(r.decision === 'abstain' ? r.nearest : [])].map(h => h.p).slice(0, 3)) }
    ctl.current?.abort(); const c = new AbortController(); ctl.current = c
    setBusy(true); setErr('')
    let relaxed = n > 1 ? !!res?.relaxed : false
    let url = buildUrl(kw.terms, filters, n, relaxed)
    try {
      let page = await fetchPage(url, c.signal)
      if (n === 1) setEea(e => kw.terms ? e : [])
      if (n === 1 && page.total < 5 && kw.terms.includes(' ')) { relaxed = true; url = buildUrl(kw.terms, filters, 1, true); page = await fetchPage(url, c.signal) }
      if (c.signal.aborted || my !== gen.current) return
      setRes(prev => n > 1 && prev && prev.page.url.split('&page=')[0] === url.split('&page=')[0] ? { ...prev, n, page: { ...page, papers: [...prev.page.papers, ...page.papers] } } : { q: t, terms: kw.terms, translated: kw.translated, page, f: filters, n, relaxed })
      if (n === 1) log({ at: page.at, source: sourceOf(page, 'OpenAlex (titles and abstracts)'), query: t, terms: (relaxed ? 'any of: ' : '') + kw.terms + (filters.aboutEthiopia && !/ethiopi/i.test(kw.terms) ? ' Ethiopia' : ''), filters: relaxed ? 'best matches first (no work matched every term)' : filterText(filters), count: page.total, url, translated: kw.translated, relaxed, exact: { sort: filters.sort, aboutEthiopia: filters.aboutEthiopia, ethiopianAffiliation: filters.ethiopianAuthors, openAccessOnly: filters.openOnly, from: filters.from, institution: filters.inst?.id || '', topic: filters.topic?.id || '', fallbackToAnyTerm: relaxed } })
      if (n === 1 && kw.terms) { setOthers(null); otherIndexes(kw.terms + (filters.aboutEthiopia && !/ethiopi/i.test(kw.terms) ? ' Ethiopia' : ''), c.signal).then(o => { if (!c.signal.aborted && my === gen.current) setOthers(o) }).catch(() => {}) } else if (n === 1) setOthers(null)
      if (t && sp.get('q') !== t) { const nx = new URLSearchParams(sp); nx.set('q', t); setSp(nx, { replace: true }) }
    } catch (e) { if (!c.signal.aborted && my === gen.current) { if (e instanceof LimitError) { setLimitAt(e.until); setErr('limit'); setRes(null) } else setErr((e as Error).message === 'busy' ? 'busy' : 'offline') } }
    finally { if (my === gen.current) setBusy(false) }
  }
  useEffect(() => { if (q) run(q, f) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => ctl.current?.abort(), [])
  const setFilter = (patch: Partial<Filters>) => { const nf = { ...f, ...patch }; setF(nf); if (res || busy || lastQ.current) run(lastQ.current || q, nf) }
  const linkQ = res?.terms ? res.terms + (res.f.aboutEthiopia && !/ethiopi/i.test(res.terms) ? ' Ethiopia' : '') : keywords(q).terms
  const examples = ['fertilizer adoption', 'productive safety net program', 'exchange rate devaluation inflation', 'women land certification', 'ጤፍ ምርት ማዳበሪያ']
  return <div className="deskfind">
    <form className="deskquery" onSubmit={e => { e.preventDefault(); run(q, f) }}>
      <Search size={18} />
      <input aria-label="Research question or keywords" placeholder="A question or keywords, in English or Amharic" value={q} maxLength={200} onChange={e => setQ(e.target.value)} />
      <button className="button primary" type="submit" disabled={busy}>{busy ? <RefreshCw size={16} className="spin" /> : 'Search'}</button>
    </form>
    <div className="deskfilters">
      <div className="segmented" role="group" aria-label="Sort">{([['relevant', 'Most relevant'], ['cited', 'Most cited'], ['recent', 'Newest']] as const).map(([k, l]) => <button key={k} type="button" className={f.sort === k ? 'selected' : ''} onClick={() => setFilter({ sort: k })}>{l}</button>)}</div>
      <button type="button" className={`chip ${f.aboutEthiopia ? 'on' : ''}`} aria-pressed={f.aboutEthiopia} onClick={() => setFilter({ aboutEthiopia: !f.aboutEthiopia })}>{f.aboutEthiopia && <Check size={13} />}About Ethiopia</button>
      <button type="button" className={`chip ${f.ethiopianAuthors ? 'on' : ''}`} aria-pressed={f.ethiopianAuthors} onClick={() => setFilter({ ethiopianAuthors: !f.ethiopianAuthors })}>{f.ethiopianAuthors && <Check size={13} />}Ethiopian affiliation</button>
      <button type="button" className={`chip ${f.openOnly ? 'on' : ''}`} aria-pressed={f.openOnly} onClick={() => setFilter({ openOnly: !f.openOnly })}>{f.openOnly && <Check size={13} />}Open access only</button>
      <div className="deskfield wide"><span>Institution</span><UiSelect value={f.inst?.id || ''} options={[{ value: '', label: 'Any institution' }, ...insts.map(x => ({ value: x.id, label: x.name }))]} onChange={v => { const x = insts.find(y => y.id === v); const inst = x ? { id: x.id, name: x.name } : null; setFilter({ inst }); if (!res && x) run(q, { ...f, inst }) }} /></div>
      {f.topic && <button type="button" className="chip on" onClick={() => setFilter({ topic: null })}>Topic: {f.topic.name}<X size={13} /></button>}
      <div className="deskfield"><span>From year</span><UiSelect value={f.from} options={[{ value: '', label: 'Any year' }, ...['2010', '2015', '2020', '2023'].map(y => ({ value: y, label: y }))]} onChange={v => setFilter({ from: v })} /></div>
    </div>
    {!res && !busy && !err && <div className="deskstart">
      <p>Search the way a senior researcher does: EEA's own work first, then the world's research on Ethiopia, then follow the citations.</p>
      <div className="examples">{examples.map(x => <button type="button" className="chip" key={x} onClick={() => { setQ(x); run(x, f) }}>{x}</button>)}</div>
    </div>}
    {err === 'empty' && <div className="nomatch"><b>Nothing to search yet.</b><p>Add a few content words, for example a crop, a policy or a place.</p></div>}
    {err === 'limit' && limitAt && <LimitNote until={limitAt} />}
    {(err === 'offline' || err === 'busy') && <div className="nomatch" role="alert"><b>{err === 'busy' ? 'OpenAlex is busy right now.' : 'Live search could not reach OpenAlex.'}</b><p>{err === 'busy' ? 'Wait a few seconds and try again.' : 'There may be no internet connection. EEA results below and the search links still work.'}</p><button className="button secondary small" type="button" onClick={() => run(q, f)}><RefreshCw size={15} />Try again</button></div>}
    {eea.length > 0 && (res || err) && <section className="desksec">
      <h3><BookOpen size={17} />From EEA publications <Badge tone="green">EEA source</Badge></h3>
      <ol className="claims">{eea.map(p => { const pub = pubById(p.pub)!; return <li key={p.id}><blockquote>{p.text}</blockquote><Link className="citechip" to={`/companion/${p.pub}${p.secN ? '?s=' + p.section : ''}`}>{pub.code} · {p.secTitle} · p. {p.page}</Link></li> })}</ol>
    </section>}
    {res && <section className="desksec">
      <h3><Globe size={17} />Outside research <Badge tone="gray">Not reviewed by EEA</Badge></h3>
      <div className="desksearched" role="status" aria-live="polite">
        <span>Searched OpenAlex titles and abstracts for <b>{res.terms}</b>{res.f.aboutEthiopia && !/ethiopi/i.test(res.terms) ? <> + <b>Ethiopia</b></> : null}</span>
        {res.page.savedOn && <SavedNote on={res.page.savedOn} />}
        {res.page.cached && <span className="deskcached">Saved copy on this device, retrieved {fmtTime(res.page.at)}. It did not use your daily search limit.</span>}
        <span>{res.page.total.toLocaleString()} works · {res.relaxed ? 'best matches first' : filterText(res.f)} · {fmtTime(res.page.at)}</span>
        {res.relaxed && <span className="deskwarn">No work matched every term, so these match some of them, with the closest matches first. Read titles carefully, or shorten your question to the key words.</span>}
        {res.translated && <span className="deskwarn">Your Amharic question was turned into English search terms with the EEA glossary. Check them, and edit the box if they miss your meaning.</span>}
        <a className="textlink" href={res.page.url} target="_blank" rel="noreferrer">See the exact query <ExternalLink size={13} /></a>
        <button type="button" className="textlink savebtn" disabled={store.saved.some(x => x.id === res.page.url)} onClick={() => { save({ id: res.page.url, q: res.q, terms: res.terms, f: res.f, total: res.page.total, ids: res.page.papers.map(p => p.id), at: new Date().toISOString() }); toast('Search saved. Check it for new papers in the Search log') }}>{store.saved.some(x => x.id === res.page.url) ? <><Check size={13} />Saved</> : <><Plus size={13} />Save this search</>}</button>
        {(() => { const c = new Map<string, { id: string; name: string; n: number }>(); res.page.papers.forEach(p => { if (p.topicId) { const x = c.get(p.topicId) || { id: p.topicId, name: p.topic, n: 0 }; x.n++; c.set(p.topicId, x) } }); const top = [...c.values()].filter(x => x.n > 1).sort((a, b) => b.n - a.n).slice(0, 4); return top.length && !res.f.topic ? <span className="desktopics">Topics in these results: {top.map(t => <button type="button" key={t.id} className="chip" onClick={() => setFilter({ topic: { id: t.id, name: t.name } })}>{t.name} ({t.n})</button>)}</span> : null })()}
      </div>
      {res.page.papers.length === 0 ? <div className="nomatch"><b>No works matched every term.</b><p>Remove a word, switch off a filter, or try a synonym. A thin result here does not mean the topic is unstudied: try the sources below.</p></div>
        : <div className="papers">{res.page.papers.map(p => <PaperCard key={p.id} p={p} saved={saved.has(p.id)} onAdd={() => { addRow(p); toast('Added to your evidence table') }} onTrail={dir => setTrail({ stack: [{ p, dir }] })} />)}</div>}
      {res.page.papers.length < res.page.total && res.page.papers.length >= 15 * res.n && <button type="button" className="button secondary deskmore" disabled={busy} onClick={() => run(res.q, res.f, res.n + 1)}>{busy ? 'Loading…' : 'Show 15 more'}</button>}
      {store.table.length > 0 && <button type="button" className="textlink deskgo" onClick={openTable}>Open your evidence table ({store.table.length}) <ChevronRight size={15} /></button>}
    </section>}
    {others && others.some(Boolean) && <section className="desksec">
      <h3><Database size={17} />Other live indexes <Badge tone="gray">Not reviewed by EEA</Badge></h3>
      <p className="muted">Indexes cover different journals, so a senior checks more than one. Counts are each index's own; they overlap.</p>
      <div className="otherix">{others.map((o, i) => o ? <article key={o.name} className="libitem"><a className="libname" href={o.url} target="_blank" rel="noreferrer">{o.name}<ExternalLink size={13} /></a><small className="muted">{o.what} · {o.total.toLocaleString()} records</small><ol>{o.hits.map(h => <li key={h.url}><a href={h.url} target="_blank" rel="noreferrer">{h.title}</a><small>{[h.venue, h.year].filter(Boolean).join(' · ')}</small></li>)}</ol></article> : <article key={i} className="libitem"><b>{['Crossref', 'DOAJ', 'Europe PMC'][i]}</b><small className="muted">Did not answer. Try again later.</small></article>)}</div>
    </section>}
    {(res || err) && linkQ && <section className="desksec">
      <h3><FileSearch size={17} />Search the same in</h3>
      <p className="muted">Each opens in a new tab and is added to your search log, so your search can be reported and repeated.</p>
      <div className="desklinks">{SEARCH_LINKS.map(s => <a key={s.name} href={s.url(linkQ)} target="_blank" rel="noreferrer" className={`desklink ${s.local ? 'local' : ''}`} onClick={() => log({ at: new Date().toISOString(), source: s.name, query: res?.q || q, terms: linkQ, filters: 'opened on the site', count: null, url: s.url(linkQ) })}><b>{s.name}</b><small>{s.kind}</small><ExternalLink size={13} /></a>)}</div>
    </section>}
    {trail && <TrailSheet stack={trail.stack} setStack={st => setTrail(st.length ? { stack: st } : null)} saved={saved} onAdd={p => { addRow(p); toast('Added to your evidence table') }} log={log} />}
  </div>
}

function PaperCard({ p, saved, onAdd, onTrail, compact }: { p: Paper; saved: boolean; onAdd: () => void; onTrail: (d: 'citedBy' | 'refs') => void; compact?: boolean }) {
  const [open, setOpen] = useState(false); const [ver, setVer] = useState<Version | 'busy' | 'error' | null>(null); const [copies, setCopies] = useState(false)
  const checkVersion = () => { setVer('busy'); publishedVersion(p).then(setVer, () => setVer('error')) }
  return <article className={`paper ${p.retracted ? 'retracted' : ''}`}>
    <a className="papertitle" href={p.link} target="_blank" rel="noreferrer">{p.title}</a>
    <p className="papermeta">{p.authors.join(', ')}{p.moreAuthors ? ` and ${p.moreAuthors} more` : ''}{p.year ? ` · ${p.year}` : ''}{p.venue ? ` · ${p.venue}` : ''}</p>
    <div className="paperbadges">
      {p.retracted && <Badge tone="red"><ShieldAlert size={12} /> Retracted</Badge>}
      <Badge tone={p.status === 'journal' ? 'blue' : p.status === 'unknown' ? 'gray' : 'amber'}>{STATUS_LABEL[p.status]}</Badge>
      {p.inDoaj && <Badge tone="green">Journal listed in DOAJ</Badge>}
      {p.ethiopian && <Badge tone="green">Ethiopian affiliation listed</Badge>}
      <span className="papercites" title="Citation counts differ between indexes">Cited {p.cites.toLocaleString()} times in OpenAlex</span>
    </div>
    {!compact && open && p.abstract && <p className="paperabs">{p.abstract}</p>}
    {copies && <ul className="copies">{p.copies.map(c => <li key={c.url}><a href={c.url} target="_blank" rel="noreferrer">{c.source}</a><small>{c.version}</small></li>)}</ul>}
    {ver === 'busy' && <p className="vernote">Checking Crossref for a journal version…</p>}
    {ver === 'error' && <p className="vernote">Could not reach Crossref. Try again later.</p>}
    {ver && typeof ver === 'object' && (ver.found ? <p className="vernote found">A journal version with the same title exists: <a href={ver.url} target="_blank" rel="noreferrer">{ver.journal}{ver.year ? `, ${ver.year}` : ''}</a>. Read and cite that version; results can change after review.</p> : <p className="vernote">No journal version with this title found in Crossref. It may still be under review, or published under a new title.</p>)}
    <div className="paperacts">
      {p.oaUrl && <a className="button secondary small" href={p.oaUrl} target="_blank" rel="noreferrer"><Unlock size={14} />Free full text</a>}
      {p.copies.length > 1 && <button type="button" className="button ghost small" aria-expanded={copies} onClick={() => setCopies(!copies)}>{p.copies.length} free copies</button>}
      {!p.oaUrl && <a className="button ghost small" href={`https://core.ac.uk/search?q=${encodeURIComponent('"' + p.title + '"')}`} target="_blank" rel="noreferrer"><Unlock size={14} />Look for a copy in CORE</a>}
      {(p.status === 'working' || p.status === 'unknown') && ver === null && <button type="button" className="button ghost small" onClick={checkVersion}><RefreshCw size={14} />Published since?</button>}
      {!compact && p.abstract && <button type="button" className="button ghost small" aria-expanded={open} onClick={() => setOpen(!open)}><ChevronDown size={14} className={open ? 'flip' : ''} />Abstract</button>}
      <button type="button" className="button ghost small" disabled={!p.cites} onClick={() => onTrail('citedBy')}>Cited by {p.cites.toLocaleString()}</button>
      <button type="button" className="button ghost small" disabled={!p.refs} onClick={() => onTrail('refs')}>References {p.refs}</button>
      <button type="button" className={`button small ${saved ? 'ghost' : 'primary'}`} disabled={saved} onClick={onAdd}>{saved ? <><Check size={14} />In your table</> : <><Plus size={14} />Add to evidence table</>}</button>
    </div>
  </article>
}

function TrailSheet({ stack, setStack, saved, onAdd, log }: { stack: { p: Paper; dir: 'citedBy' | 'refs' }[]; setStack: (s: { p: Paper; dir: 'citedBy' | 'refs' }[]) => void; saved: Set<string>; onAdd: (p: Paper) => void; log: (e: LogEntry) => void }) {
  const top = stack[stack.length - 1]; const [page, setPage] = useState<Page | null>(null); const [err, setErr] = useState<false | true | Date>(false)
  useEffect(() => {
    const c = new AbortController(); setPage(null); setErr(false); const url = trailUrl(top.p.id, top.dir)
    fetchPage(url, c.signal).then(pg => { if (c.signal.aborted) return; setPage(pg); log({ at: pg.at, source: sourceOf(pg, top.dir === 'citedBy' ? 'OpenAlex citation trail (forward)' : 'OpenAlex citation trail (backward)'), query: top.p.title, terms: top.p.id, filters: 'sorted by citations', count: pg.total, url }) }).catch(e => { if (!c.signal.aborted) setErr(e instanceof LimitError ? e.until : true) })
    return () => c.abort()
  }, [top.p.id, top.dir]) // eslint-disable-line react-hooks/exhaustive-deps
  const title = top.dir === 'citedBy' ? 'Papers that cite this' : 'What this paper cites'
  return <Sheet title={title} sub={top.p.title} onClose={() => setStack([])}>
    <div className="trail">
      {stack.length > 1 && <button type="button" className="textlink" onClick={() => setStack(stack.slice(0, -1))}><ArrowLeft size={14} />Back to {stack[stack.length - 2].p.title.slice(0, 60)}{stack[stack.length - 2].p.title.length > 60 ? '…' : ''}</button>}
      <p className="muted">{top.dir === 'citedBy' ? 'Forward snowballing: newer work that builds on, tests or disputes this paper. Sorted by citations.' : 'Backward snowballing: the foundations this paper rests on. Sorted by citations.'} {page ? `${page.total.toLocaleString()} found in OpenAlex${page.total > 15 ? ', top 15 shown' : ''}.` : ''}</p>
      {err instanceof Date ? <LimitNote until={err} /> : err && <div className="nomatch"><b>Could not load the trail.</b><p>Check the connection and try again.</p></div>}
      {page?.savedOn && <SavedNote on={page.savedOn} />}
      {!page && !err && <p className="muted"><RefreshCw size={14} className="spin" /> Loading…</p>}
      {page && <div className="papers">{page.papers.map(p => <PaperCard key={p.id} p={p} compact saved={saved.has(p.id)} onAdd={() => onAdd(p)} onTrail={d => setStack([...stack, { p, dir: d }])} />)}</div>}
    </div>
  </Sheet>
}

// ---------- Workflow ----------
function WorkflowTab({ done, toggle, openStage, openFind }: { done: number[]; toggle: (n: number) => void; openStage: (id: string) => void; openFind: () => void }) {
  return <div className="deskflow">
    <div className="deskintro"><p>How experienced economists move from a question to a result, drawn from the Cochrane Handbook, PRISMA 2020, 3ie, the World Bank DIME handbook, the AEA data policy and Bellemare’s guide to applied papers. Tick steps as your project passes them.</p><span className="deskprog"><b>{done.length}</b> of {WORKFLOW.length} done</span></div>
    <ol className="flowsteps">{WORKFLOW.map(s => { const st = STAGES.find(x => x.id === s.stage)!; const isDone = done.includes(s.n); return <li key={s.n} className={isDone ? 'done' : ''}>
      <button type="button" className="flowtick" aria-pressed={isDone} aria-label={`Mark step ${s.n} ${isDone ? 'not done' : 'done'}`} onClick={() => toggle(s.n)}>{isDone ? <Check size={16} /> : s.n}</button>
      <div>
        <h3>{s.title}</h3>
        <p>{s.do}</p>
        <p className="flowmistake"><b>Common mistake:</b> {s.mistake}</p>
        <div className="flowacts">
          {(s.n === 3 || s.n === 4) && <button type="button" className="button secondary small" onClick={openFind}><Search size={14} />{s.n === 3 ? 'Search now' : 'Follow citations'}</button>}
          <button type="button" className="button ghost small" onClick={() => openStage(st.id)}><Library size={14} />Tools: {st.title}</button>
          <a className="textlink" href={s.source[1]} target="_blank" rel="noreferrer"><Quote size={13} />{s.source[0]}</a>
        </div>
      </div>
    </li> })}</ol>
  </div>
}

// ---------- Library ----------
function LibraryTab({ stage, setStage, q, log }: { stage: string; setStage: (s: string) => void; q: string; log: (e: LogEntry) => void }) {
  const [text, setText] = useState(''); const [local, setLocal] = useState(false)
  const t = text.trim().toLowerCase()
  const shown = STAGES.filter(s => stage === 'all' || s.id === stage).map(s => ({ ...s, items: s.items.filter(i => (!local || i.local) && (!t || `${i.name} ${i.use} ${i.tip}`.toLowerCase().includes(t))) })).filter(s => s.items.length)
  return <div className="desklib">
    <div className="deskintro"><p>Where a senior Ethiopian economist goes at each stage of a project, with what each source is for and a practical tip. Most cost nothing.</p></div>
    <div className="libbar">
      <label className="libsearch"><Search size={15} /><input aria-label="Filter sources" placeholder="Filter sources" value={text} onChange={e => setText(e.target.value)} /></label>
      <button type="button" className={`chip ${local ? 'on' : ''}`} aria-pressed={local} onClick={() => setLocal(!local)}>{local && <Check size={13} />}Ethiopia and Africa</button>
    </div>
    <div className="libstages" role="group" aria-label="Stage"><button type="button" className={`chip ${stage === 'all' ? 'on' : ''}`} onClick={() => setStage('all')}>All stages</button>{STAGES.map(s => <button type="button" key={s.id} className={`chip ${stage === s.id ? 'on' : ''}`} onClick={() => setStage(s.id)}>{s.n}. {s.title}</button>)}</div>
    {shown.length === 0 && <div className="nomatch"><b>No sources match.</b><p>Clear the filter or choose all stages.</p></div>}
    {shown.map(s => <section className="libstage" key={s.id}>
      <h3><span>{s.n}</span>{s.title}</h3><p className="libwhy">{s.why}</p>
      <div className="libgrid">{s.items.map(i => <article className="libitem" key={i.name}>
        <a className="libname" href={i.url} target={i.url.startsWith('#') ? undefined : '_blank'} rel="noreferrer">{i.name}{!i.url.startsWith('#') && <ExternalLink size={13} />}</a>
        <p>{i.use}</p>
        <p className="libtip"><b>Senior tip:</b> {i.tip}</p>
        <div className="libmeta"><Badge tone="gray">{i.access}</Badge>{i.local && <Badge tone="green">Ethiopia and Africa</Badge>}{i.check && <Badge tone="amber">Confirm details with the provider</Badge>}</div>
        {i.search && q && <a className="textlink" href={i.search(q)} target="_blank" rel="noreferrer" onClick={() => log({ at: new Date().toISOString(), source: i.name, query: q, terms: q, filters: 'opened on the site', count: null, url: i.search!(q) })}>Search “{q}” here <ChevronRight size={14} /></a>}
      </article>)}</div>
    </section>)}
  </div>
}

// ---------- Data ----------
const DATA_SEARCH: { name: string; url: (q: string) => string }[] = [
  { name: 'World Bank Microdata Library', url: q => `https://microdata.worldbank.org/index.php/catalog?sk=${encodeURIComponent(q)}` },
  { name: 'Google Dataset Search', url: q => `https://datasetsearch.research.google.com/search?query=${encodeURIComponent(q)}` },
  { name: 'Harvard Dataverse', url: q => `https://dataverse.harvard.edu/dataverse/harvard?q=${encodeURIComponent(q)}` },
  { name: 'Humanitarian Data Exchange', url: q => `https://data.humdata.org/dataset?q=${encodeURIComponent(q)}` },
]
function DataTab({ q, log }: { q: string; log: (e: LogEntry) => void }) {
  const [topic, setTopic] = useState<Topic | 'all'>('all'); const [open, setOpen] = useState(false)
  const list = DATASETS.filter(d => (topic === 'all' || d.topics.includes(topic)) && (!open || d.open))
  const dq = (q ? keywords(q).terms + ' ' : '') + 'Ethiopia'
  return <div className="deskdata">
    <div className="deskintro"><p>Which data can answer your question? Each entry says who collects it, the level, the years, how to get access, and the trap seniors watch for.</p></div>
    <div className="libstages" role="group" aria-label="Topic"><button type="button" className={`chip ${topic === 'all' ? 'on' : ''}`} onClick={() => setTopic('all')}>All topics</button>{TOPICS.map(([id, l]) => <button type="button" key={id} className={`chip ${topic === id ? 'on' : ''}`} onClick={() => setTopic(id)}>{l}</button>)}<button type="button" className={`chip ${open ? 'on' : ''}`} aria-pressed={open} onClick={() => setOpen(!open)}>{open && <Check size={13} />}Free to download or register</button></div>
    <div className="datagrid">{list.map(d => <article className="dataset" key={d.name}>
      <a className="libname" href={d.url} target="_blank" rel="noreferrer">{d.name}<ExternalLink size={13} /></a>
      <small className="muted">{d.by}</small>
      <p>{d.what}</p>
      <dl><dt>Level</dt><dd>{d.level}</dd><dt>Years</dt><dd>{d.years}</dd><dt>Access</dt><dd>{d.access}</dd></dl>
      <p className="libtip"><b>Watch for:</b> {d.tip}</p>
      {d.check && <Badge tone="amber">Confirm access with the provider</Badge>}
    </article>)}</div>
    <section className="desksec"><h3><FileSearch size={17} />Search data repositories for “{dq}”</h3><div className="desklinks">{DATA_SEARCH.map(s => <a key={s.name} className="desklink" href={s.url(dq)} target="_blank" rel="noreferrer" onClick={() => log({ at: new Date().toISOString(), source: s.name, query: dq, terms: dq, filters: 'dataset search', count: null, url: s.url(dq) })}><b>{s.name}</b><small>Datasets</small><ExternalLink size={13} /></a>)}</div></section>
  </div>
}

// ---------- Evidence table ----------
function TableTab({ rows, log, set, openFind }: { rows: Row[]; log: LogEntry[]; set: (r: Row[]) => void; openFind: () => void }) {
  const [view, setView] = useState<'edit' | 'compare'>('edit')
  const patch = (id: string, p: Partial<Row>) => set(rows.map(r => r.id === id ? { ...r, ...p } : r))
  const found = log.filter(l => l.count !== null && l.source.startsWith('OpenAlex (')).reduce((n, l) => n + (l.count || 0), 0)
  const inc = rows.filter(r => r.decision === 'include'); const exc = rows.filter(r => r.decision === 'exclude')
  const noReason = exc.filter(r => !r.reason.trim()).length
  const exportCsv = () => downloadCSV('evidence-table.csv', [['Title', 'Authors', 'Year', 'Venue', 'Status', 'Link', 'Cited (OpenAlex)', 'Setting', 'Data', 'Method', 'Main finding', 'Limits', 'Decision', 'Reason'], ...rows.map(r => [r.title, r.authors, r.year ?? '', r.venue, r.status, r.link, r.cites, r.setting, r.data, r.method, r.finding, r.limits, r.decision, r.reason])])
  if (!rows.length) return <div className="empty desksec"><ClipboardList size={26} /><b>Your evidence table is empty</b><p className="muted">Search, then press “Add to evidence table” on papers worth reading. Here you record each study’s setting, data, method and finding, and decide what to include, the way a literature review is built.</p><button type="button" className="button primary" onClick={openFind}><Search size={15} />Find research</button></div>
  return <div className="desktable">
    <div className="prisma" aria-label="Screening summary">
      <div><b>{found.toLocaleString()}</b><small>records found in logged searches</small></div><ChevronRight size={16} />
      <div><b>{rows.length}</b><small>saved for screening</small></div><ChevronRight size={16} />
      <div><b>{inc.length}</b><small>included</small></div>
      <div className="exc"><b>{exc.length}</b><small>excluded{noReason ? `, ${noReason} without a reason` : ', all with reasons'}</small></div>
    </div>
    <div className="tablebar">
      <div className="segmented" role="group" aria-label="View"><button type="button" className={view === 'edit' ? 'selected' : ''} onClick={() => setView('edit')}>Record studies</button><button type="button" className={view === 'compare' ? 'selected' : ''} onClick={() => setView('compare')}>Compare included ({inc.length})</button></div>
      <button type="button" className="button secondary small" onClick={exportCsv}><Download size={14} />Export CSV</button>
    </div>
    {view === 'edit' ? <div className="rows">{rows.map(r => <article key={r.id} className={`evrow ${r.decision}`}>
      <div className="evhead"><a href={r.link} target="_blank" rel="noreferrer">{r.title}</a><button type="button" className="iconbutton" aria-label="Remove from table" onClick={() => set(rows.filter(x => x.id !== r.id))}><Trash2 size={15} /></button></div>
      <p className="papermeta">{r.authors}{r.year ? ` · ${r.year}` : ''} · {r.status}</p>
      <div className="evfields">
        <label>Setting<input value={r.setting} placeholder="Where, when, who" onChange={e => patch(r.id, { setting: e.target.value })} /></label>
        <label>Data<input value={r.data} placeholder="Survey, wave, sample size" onChange={e => patch(r.id, { data: e.target.value })} /></label>
        <div className="evselect"><span>Method</span><UiSelect value={r.method} placeholder="Choose the design" options={METHODS} onChange={v => patch(r.id, { method: v })} /></div>
        <label className="wide">Main finding<input value={r.finding} placeholder="The result, with its size" onChange={e => patch(r.id, { finding: e.target.value })} /></label>
        <label className="wide">Limits<input value={r.limits} placeholder="What the design cannot show" onChange={e => patch(r.id, { limits: e.target.value })} /></label>
      </div>
      {r.method && <p className="evask"><b>Referee question:</b> {ASK[r.method]}</p>}
      <div className="evdecide"><div className="segmented" role="group" aria-label="Decision">{(['include', 'maybe', 'exclude'] as Decision[]).map(d => <button type="button" key={d} className={r.decision === d ? 'selected' : ''} onClick={() => patch(r.id, { decision: d })}>{d === 'include' ? 'Include' : d === 'maybe' ? 'Not sure' : 'Exclude'}</button>)}</div>
        {r.decision === 'exclude' && <input className={r.reason.trim() ? '' : 'needs'} aria-label="Reason for excluding" value={r.reason} placeholder="Reason for excluding (required for the record)" onChange={e => patch(r.id, { reason: e.target.value })} />}</div>
    </article>)}</div>
      : inc.length === 0 ? <div className="nomatch"><b>No included studies yet.</b><p>Mark studies as Include to compare them side by side.</p></div>
      : <div className="comparewrap"><table className="compare"><thead><tr><th>Study</th><th>Setting</th><th>Data</th><th>Method</th><th>Main finding</th><th>Limits</th></tr></thead><tbody>{inc.map(r => <tr key={r.id}><td><a href={r.link} target="_blank" rel="noreferrer">{r.title}</a><small>{r.authors.split(',')[0]}{r.year ? ` ${r.year}` : ''}</small></td><td>{r.setting || '—'}</td><td>{r.data || '—'}</td><td>{r.method || '—'}</td><td>{r.finding || '—'}</td><td>{r.limits || '—'}</td></tr>)}</tbody></table></div>}
  </div>
}

// ---------- Search log ----------
function SavedSearches({ saved, setSaved, open }: { saved: Saved[]; setSaved: (s: Saved[]) => void; open: (s: Saved) => void }) {
  const [busy, setBusy] = useState('')
  const check = async (sv: Saved) => {
    setBusy(sv.id)
    try {
      const pg = await fetchPage(buildUrl(sv.terms, { ...sv.f, sort: 'recent' }), undefined, true)
      const fresh = pg.papers.filter(p => !sv.ids.includes(p.id))
      const grew = Math.max(0, pg.total - sv.total)
      setSaved(saved.map(x => x.id === sv.id ? { ...x, checked: new Date().toISOString(), fresh: Math.max(grew, 0), freshTitles: fresh.slice(0, 3).map(p => p.title), ids: [...new Set([...x.ids, ...pg.papers.map(p => p.id)])], total: pg.total } : x))
      toast(grew ? `${grew} new since you saved it` : 'Nothing new since last check')
    } catch (e) { toast(e instanceof LimitError ? `Daily search limit reached. Try again after ${e.until.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}` : 'Could not reach OpenAlex') } finally { setBusy('') }
  }
  return <section className="desksec savedsec">
    <h3><History size={17} />Saved searches</h3>
    {!saved.length ? <p className="muted">Save a search on the Find tab and check it here for papers that appeared since, the way seniors keep up with a field.</p> :
    <ol className="logs">{saved.map(sv => <li key={sv.id}><time>Saved {fmtTime(sv.at)}</time><div><b>“{sv.terms || sv.f.inst?.name || sv.f.topic?.name}”</b><small>{filterText(sv.f)}{sv.f.inst ? ` · ${sv.f.inst.name}` : ''} · {sv.total.toLocaleString()} works{sv.checked ? ` · checked ${fmtTime(sv.checked)}: ${sv.fresh ? sv.fresh + ' new' : 'nothing new'}` : ''}</small>{sv.freshTitles && sv.fresh ? <ul className="freshlist">{sv.freshTitles.map(t => <li key={t}>{t}</li>)}</ul> : null}</div><div className="flowacts"><button type="button" className="button secondary small" disabled={busy === sv.id} onClick={() => check(sv)}>{busy === sv.id ? 'Checking…' : 'Check for new'}</button><button type="button" className="button ghost small" onClick={() => open(sv)}>Open</button><button type="button" className="iconbutton" aria-label="Delete saved search" onClick={() => setSaved(saved.filter(x => x.id !== sv.id))}><Trash2 size={15} /></button></div></li>)}</ol>}
  </section>
}

function LogTab({ log, clear, saved, setSaved, open }: { log: LogEntry[]; clear: () => void; saved: Saved[]; setSaved: (s: Saved[]) => void; open: (s: Saved) => void }) {
  const [confirm, setConfirm] = useState(false)
  const report = () => {
    const db = [...new Set(log.map(l => l.source))]
    return `Search record (EEA One Research desk)\nSources searched: ${db.join('; ')}\nPeriod: ${log.length ? fmtTime(log[log.length - 1].at) + ' to ' + fmtTime(log[0].at) : ''}\n\n` + log.slice().reverse().map((l, i) => `${i + 1}. ${fmtTime(l.at)} | ${l.source} | "${l.terms}" | ${l.filters}${l.relaxed ? ' | fell back to any term' : ''}${l.count !== null ? ` | ${l.count} records` : ''}\n   asked: ${l.query}\n   ${l.url}`).join('\n')
  }
  if (!log.length) return <><SavedSearches saved={saved} setSaved={setSaved} open={open} /><div className="empty desksec"><History size={26} /><b>No searches yet</b><p className="muted">Every live search, citation trail and outside link you open is recorded here with its date, terms and filters, so your literature search can be reported and repeated, as PRISMA 2020 asks.</p></div></>
  return <div className="desklog"><SavedSearches saved={saved} setSaved={setSaved} open={open} />
    <div className="tablebar">
      <p className="muted">{log.length} searches recorded on this device.</p>
      <div className="flowacts">
        <button type="button" className="button secondary small" onClick={() => { navigator.clipboard?.writeText(report()).then(() => toast('Search record copied'), () => toast('Copy failed')) }}><Copy size={14} />Copy search record</button>
        <button type="button" className="button secondary small" onClick={() => downloadCSV('search-log.csv', [['Time', 'Source', 'Question as typed', 'Terms searched', 'Filters', 'Exact filter values', 'Fell back to any term', 'Records', 'Request URL'], ...log.map(l => [l.at, l.source, l.query, l.terms, l.filters, l.exact ? JSON.stringify(l.exact) : '', l.relaxed ? 'yes' : 'no', l.count ?? '', l.url])])}><Download size={14} />Export CSV</button>
        {confirm ? <><button type="button" className="button small danger" onClick={() => { clear(); setConfirm(false) }}>Clear all</button><button type="button" className="button ghost small" onClick={() => setConfirm(false)}><X size={14} />Keep</button></> : <button type="button" className="button ghost small" onClick={() => setConfirm(true)}><Trash2 size={14} />Clear</button>}
      </div>
    </div>
    <ol className="logs">{log.map((l, i) => <li key={i}><time>{fmtTime(l.at)}</time><div><b>{l.source}</b><p>“{l.terms}”{l.translated ? ' (from an Amharic question)' : ''}</p><small>{l.filters}{l.count !== null ? ` · ${l.count.toLocaleString()} records` : ''}</small></div><a className="iconbutton" href={l.url} target="_blank" rel="noreferrer" aria-label="Run this search again"><ExternalLink size={15} /></a></li>)}</ol>
  </div>
}

// ---------- Project plan: the three gaps the lifecycle research found ----------
const DMP = ['Where raw data is stored, encrypted, with a backup', 'Who can access identifiable data, and how access is removed', 'How names and phone numbers are separated from answers', 'Consent wording covers storage, sharing and reuse', 'Folder and file naming follows one structure (DIME handbook)', 'Code is under version control, with one master script', 'Retention period and how data is destroyed or archived', 'What will be shared publicly, and in what anonymised form']
const ACCESS = [['owner', 'Data owner (agency and unit)'], ['approver', 'Who approves access'], ['use', 'What use is permitted'], ['confidential', 'Confidentiality conditions'], ['review', 'Does the agency review results before publication?'], ['transfer', 'Can the data leave Ethiopia? (Proclamation 1321/2024)'], ['contact', 'Named contact person']] as const
const COSTS = [['enum', 'Enumerators', 'people'], ['days', 'Field days', 'days'], ['rate', 'Daily rate per enumerator', 'Br'], ['sup', 'Supervisors', 'people'], ['suprate', 'Daily rate per supervisor', 'Br'], ['transport', 'Transport per field day', 'Br'], ['airtime', 'Airtime and data per person per day', 'Br'], ['translate', 'Translation and back translation', 'Br'], ['ethics', 'Ethics review fees', 'Br'], ['pub', 'Publication charges after waivers', 'Br'], ['contingency', 'Contingency', '%']] as const
function PlanTab({ plan, set }: { plan: Record<string, string>; set: (k: string, v: string) => void }) {
  const n = (k: string) => Math.max(0, Number(plan['c_' + k]) || 0)
  const people = n('enum') + n('sup')
  const lines: [string, number][] = [['Enumerators', n('enum') * n('days') * n('rate')], ['Supervisors', n('sup') * n('days') * n('suprate')], ['Transport', n('days') * n('transport')], ['Airtime and data', people * n('days') * n('airtime')], ['Translation', n('translate')], ['Ethics review', n('ethics')], ['Publication', n('pub')]]
  const sub = lines.reduce((a, [, v]) => a + v, 0); const cont = Math.round(sub * Math.min(n('contingency'), 100) / 100)
  const dmpDone = DMP.filter((_, i) => plan['dmp_' + i] === '1').length; const accDone = ACCESS.filter(([k]) => (plan['acc_' + k] || '').trim()).length
  const br = (v: number) => 'Br ' + v.toLocaleString()
  return <div className="deskplan">
    <div className="deskintro"><p>The parts of a project that sink fieldwork when they are left late: a data management plan, an access agreement for government data, and a budget that counts every cost. Saved on this device.</p></div>
    <section className="desksec planbox"><h3><ShieldAlert size={17} />Data management plan <span className="deskprog"><b>{dmpDone}</b> of {DMP.length}</span></h3>
      <ul className="checks">{DMP.map((d, i) => <li key={i}><label><input type="checkbox" checked={plan['dmp_' + i] === '1'} onChange={e => set('dmp_' + i, e.target.checked ? '1' : '')} />{d}</label></li>)}</ul></section>
    <section className="desksec planbox"><h3><FileSearch size={17} />Access agreement for administrative data <span className="deskprog"><b>{accDone}</b> of {ACCESS.length}</span></h3>
      <p className="muted">There is no single national process covering every agency, so settle these with the data owner in writing before analysis.</p>
      <div className="evfields">{ACCESS.map(([k, l]) => <label key={k} className="wide">{l}<input value={plan['acc_' + k] || ''} onChange={e => set('acc_' + k, e.target.value)} /></label>)}</div></section>
    <section className="desksec planbox"><h3><Database size={17} />Fieldwork budget</h3>
      <p className="muted">Enter your own figures. EEA One does not supply rates; check them against the funder's eligible cost rules.</p>
      <div className="costgrid">{COSTS.map(([k, l, u]) => <label key={k}>{l}<span><input inputMode="numeric" aria-label={l} value={plan['c_' + k] || ''} placeholder="0" onChange={e => set('c_' + k, e.target.value.replace(/[^\d.]/g, ''))} /><em>{u}</em></span></label>)}</div>
      <table className="budget"><tbody>{lines.map(([l, v]) => <tr key={l}><td>{l}</td><td>{br(v)}</td></tr>)}<tr><td>Contingency ({Math.min(n('contingency'), 100)}%)</td><td>{br(cont)}</td></tr><tr className="total"><td>Total</td><td>{br(sub + cont)}</td></tr></tbody></table>
    </section>
  </div>
}

function SavedNote({ on }: { on: string }) {
  return <span className="deskcached desksaved" role="note"><b>Saved copy from {fmtDay(on)}.</b> Live search is not available right now (no connection, OpenAlex busy, or the daily limit reached), so these are the results this same search returned on that day, kept with EEA One. Counts may have changed since. Try again later for live results.</span>
}

function LimitNote({ until }: { until: Date }) {
  const hrs = Math.max(1, Math.round((until.getTime() - Date.now()) / 3600000))
  return <div className="nomatch limitnote" role="alert">
    <b>The free daily search limit for this connection is used up.</b>
    <p>OpenAlex allows about 100 live searches a day for each internet connection without a key. It resets at {until.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}{until.toDateString() !== new Date().toDateString() ? ' tomorrow' : ''}, in about {hrs} {hrs === 1 ? 'hour' : 'hours'}.</p>
    <p>Until then: searches you already ran open from the saved copy on this device, the example searches open from a dated saved copy kept with EEA One, and the EEA results, the search links below, the library, the data finder and your evidence table all still work.</p>
  </div>
}
