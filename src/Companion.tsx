import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Library, ClipboardList, History, FileSearch, GitBranch, Calculator, Globe, ArrowLeft, BarChart3, BookOpen, Check, ChevronRight, Copy, Database, Download, ExternalLink, FileText, Mic, Plus, Printer, Quote, ListChecks, Search, Send, Share2, Sparkles, Upload, X } from 'lucide-react'
import { isOpenFor, useDemo } from './state/store'
import { Badge, Card, PageHead, SectionTitle, Sheet, downloadCSV, toast } from './App'
import { UiSelect } from './UiSelect'
import { ANSWERS, DATABASE, OFF_CORPUS, PUBLICATIONS, answerById, isAmharic, pubById, type Answer, type Bi, type Publication, type Use } from './research/corpus'
import { PASSAGES, analyze, brief, passageById, type Audience, type Passage, type Relation, type Result } from './research/engine'
import coverOutlook from './assets/cover-outlook.jpg'
import coverQmu from './assets/cover-qmu.jpg'

const useT = () => { const { state } = useDemo(); const am = state.lang === 'am'; return { am, T: (en: string, amh: string) => am ? amh : en } }
const fmt = (n: number) => n.toLocaleString('en-US')
const TOPICS = ['All', 'Macro Economy', 'Welfare and Human Development', 'Gender and WEE']

// ---------- small safe helpers ----------
const STORE_KEY = 'eea-one-research-v1'
type Submission = { id: string; title: string; topic: string; file: string; stage: number; when: string }
function loadSubs(): Submission[] { try { const v = JSON.parse(localStorage.getItem(STORE_KEY) || '[]'); return Array.isArray(v) ? v.filter(x => x && typeof x.title === 'string' && typeof x.stage === 'number') : [] } catch { return [] } }
function saveSubs(s: Submission[]) { try { localStorage.setItem(STORE_KEY, JSON.stringify(s)) } catch { /* storage blocked: keep in memory */ } }
async function copyText(text: string, done: string) {
  try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); toast(done); return true } } catch { /* fall through */ }
  try { const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); if (ok) { toast(done); return true } } catch { /* ignore */ }
  toast('Copy is blocked here. Select the text and copy it by hand.'); return false
}
function safePrint() { try { window.print() } catch { toast('Printing is not available in this browser') } }
export const citeText = (p: Publication) => `${p.authors} (${p.date.split(' ').pop()}). ${p.title.en}. ${p.series}. Addis Ababa: Ethiopian Economics Association.`

function PubCover({ p, small = false }: { p: Publication; small?: boolean }) {
  if (p.cover === 'qmu' || p.cover === 'outlook') return <div className={'pcover img' + (small ? ' sm' : '')}><img src={p.cover === 'qmu' ? coverQmu : coverOutlook} alt={p.title.en + ' cover'} /></div>
  return <div className={'pcover ' + p.cover + (small ? ' sm' : '')}><small>EEA</small><b>{p.code}</b><span>{p.series}</span><i /></div>
}

// ---------- chart ----------
export function BarChart({ p }: { p: Publication }) {
  const { am } = useT(); const c = p.chart
  const max = Math.max(...c.series.flatMap(s => s.values)) * 1.15
  const W = 560, H = 230, pad = 34, groupW = (W - pad * 2) / c.labels.length, barW = Math.min(46, (groupW - 18) / c.series.length)
  return <figure className="pchart">
    <figcaption><b>{am ? c.title.am : c.title.en}</b><span>{c.unit} · {c.period}</span></figcaption>
    <svg viewBox={`0 0 ${W} ${H + 40}`} role="img" aria-label={c.title.en + ': ' + c.series.map(s => s.name + ' ' + s.values.join(', ')).join('; ')}>
      {[0, .25, .5, .75, 1].map(f => <line key={f} x1={pad} x2={W - pad} y1={H - f * (H - 20)} y2={H - f * (H - 20)} className="pgrid" />)}
      {c.labels.map((l, i) => <g key={l}>
        {c.series.map((s, j) => { const h = s.values[i] / max * (H - 20); const x = pad + i * groupW + (groupW - barW * c.series.length) / 2 + j * barW; return <g key={s.name}><rect className={'pbar s' + j} x={x + 2} y={H - h} width={barW - 4} height={h} rx={4} /><text className="pval" x={x + barW / 2} y={H - h - 6} textAnchor="middle">{s.values[i]}</text></g> })}
        <text className="plabel" x={pad + i * groupW + groupW / 2} y={H + 20} textAnchor="middle">{l}</text>
      </g>)}
    </svg>
    <div className="plegend">{c.series.map((s, j) => <span key={s.name}><i className={'s' + j} />{s.name}</span>)}</div>
    <small className="psource">Source: {c.source}</small>
  </figure>
}

// ---------- home ----------
export function Companion() {
  const { am, T } = useT(); const nav = useNavigate()
  const [topic, setTopic] = useState('All'); const [q, setQ] = useState('')
  const list = PUBLICATIONS.filter(p => topic === 'All' || p.topic === topic)
  const featured = PUBLICATIONS[0]
  const ask = (text: string) => { const t = text.trim(); if (!t) { toast(T('Type a question first', 'መጀመሪያ ጥያቄ ይጻፉ')); return } nav('/ask?q=' + encodeURIComponent(t)) }
  return <div className="page companion">
    <div className="chero">
      <span className="eyebrow light">EEA Research Companion</span>
      <h1>{T('Ethiopian economic research, explained and cited.', 'የኢትዮጵያ ኢኮኖሚ ጥናት፣ በቀላሉ የተብራራና የተጠቀሰ።')}</h1>
      <p>{T('Read the plain language brief or the full report, see the data, and ask the research assistant in English or Amharic. Every answer points to the page it came from.', 'ቀላሉን ማጠቃለያ ወይም ሙሉውን ሪፖርት ያንብቡ፣ መረጃውን ይመልከቱ፣ የጥናት ረዳቱን በእንግሊዝኛ ወይም በአማርኛ ይጠይቁ። እያንዳንዱ መልስ የመጣበትን ገጽ ያሳያል።')}</p>
      <form className="caskbar" onSubmit={e => { e.preventDefault(); ask(q) }}>
        <Sparkles size={18} />
        <input aria-label={T('Ask the research', 'ጥናቱን ይጠይቁ')} placeholder={T('Ask about inflation, food prices, debt, jobs…', 'ስለ ዋጋ ግሽበት፣ የምግብ ዋጋ፣ ዕዳ፣ ሥራ ይጠይቁ…')} value={q} onChange={e => setQ(e.target.value)} />
        <button type="submit" className="button primary"><Send size={16} />{T('Ask', 'ጠይቅ')}</button>
      </form>
      <div className="cquick">{ANSWERS.slice(0, 4).map(a => <button key={a.id} type="button" className="chip" onClick={() => ask(am ? a.q.am : a.q.en)}>{am ? a.q.am : a.q.en}</button>)}</div>
    </div>

    <div className="cstats">
      {[[fmt(PUBLICATIONS.reduce((s, p) => s + p.impact.reads, 0)), T('reads this year', 'በዚህ ዓመት ንባቦች')], [fmt(PUBLICATIONS.reduce((s, p) => s + p.impact.downloads, 0)), T('downloads', 'ውርዶች')], [String(PUBLICATIONS.reduce((s, p) => s + p.impact.citations, 0)), T('citations tracked', 'የተመዘገቡ ጥቅሶች')], [String(PUBLICATIONS.length), T('publications in the demo corpus', 'በማሳያው ውስጥ ያሉ ኅትመቶች')]].map(([v, l]) => <div key={l}><b>{v}</b><span>{l}</span></div>)}
      <small>{T('Demo figures', 'የማሳያ አሃዞች')}</small>
    </div>

    <section className="ctools" aria-labelledby="ctools-title">
      <div className="ctoolshead"><div><span className="eyebrow">{T('More tools on EEA One', 'ተጨማሪ መሣሪያዎች')}</span><h2 id="ctools-title">{T('Research tools', 'የጥናት መሣሪያዎች')}</h2><p>{T('Everything a researcher needs, from the first question to the policy brief. Swipe or scroll to see them all.', 'ከመጀመሪያው ጥያቄ እስከ የፖሊሲ ማስታወሻ ድረስ።')}</p></div><Link className="button secondary small" to="/desk"><Library size={15} />{T('Open the Research desk', 'የጥናት ዴስክ ክፈት')}</Link></div>
      <div className="ctoolrail">{([
        ['/ask', Sparkles, T('Research assistant', 'የጥናት ረዳት'), T('Ask in English or Amharic. Answers quote EEA pages and say when they cannot answer.', 'በእንግሊዝኛ ወይም በአማርኛ ይጠይቁ።')],
        ['/desk?tab=find', Globe, T('Find research worldwide', 'የዓለም ጥናቶችን ፈልግ'), T('Live search of 250 million papers, EEA work first, with free copies and status labels.', 'የ250 ሚሊዮን ጥናቶች ቀጥታ ፍለጋ።')],
        ['/desk?tab=find&q=fertilizer%20adoption', GitBranch, T('Citation trails', 'የጥቅስ ዱካ'), T('Follow who a paper cites and who cites it, as deep as you need.', 'አንድ ጥናት የጠቀሳቸውንና የጠቀሱትን ይከተሉ።')],
        ['/desk?tab=table', ClipboardList, T('Evidence table', 'የማስረጃ ሰንጠረዥ'), T('Record setting, data, method and finding for each study, then compare and export.', 'እያንዳንዱን ጥናት ይመዝግቡ፣ ያወዳድሩ።')],
        ['/desk?tab=log', History, T('Search log and alerts', 'የፍለጋ መዝገብና ማሳወቂያ'), T('Every search recorded so it can be repeated. Save a search and check it for new papers.', 'እያንዳንዱ ፍለጋ ይመዘገባል።')],
        ['/desk?tab=workflow', ListChecks, T('Senior workflow', 'የልምድ ባለሙያ ሂደት'), T('Ten steps from question to replication, with the common mistake at each step.', 'ከጥያቄ እስከ ድግግሞሽ አሥር ደረጃዎች።')],
        ['/desk?tab=library', Library, T('Source library', 'የምንጮች ቤተ መጻሕፍት'), T('81 checked sources in 14 stages: paywall access, funding, ethics, journals, policy.', '81 ምንጮች በ14 ደረጃዎች።')],
        ['/desk?tab=data', Database, T('Ethiopia data finder', 'የኢትዮጵያ መረጃ ፈላጊ'), T('19 datasets with level, years, access route and the trap to watch for.', '19 የመረጃ ስብስቦች።')],
        ['/desk?tab=plan', Calculator, T('Project plan', 'የፕሮጀክት ዕቅድ'), T('Data management checklist, data access agreement and a fieldwork budget in birr.', 'የመረጃ አያያዝ፣ የመረጃ ስምምነትና በጀት።')],
      ] as [string, React.ElementType, string, string][]).map(([to, Icon, name, line], k) => <Link key={to} to={to} className="ctool" style={{ animationDelay: `${k * 60}ms` }}><span className="ctoolicon"><Icon size={20} /></span><b>{name}</b><p>{line}</p><span className="ctoolgo">{T('Open', 'ክፈት')} <ChevronRight size={14} /></span></Link>)}</div>
    </section>

    <SectionTitle>{T('Featured report', 'ተለይቶ የቀረበ ሪፖርት')}</SectionTitle>
    <Card className="cfeature">
      <PubCover p={featured} />
      <div>
        <span className="eyebrow">{featured.series} · {featured.date}</span>
        <h2>{am ? featured.title.am : featured.title.en}</h2>
        <p>{am ? featured.lead.am : featured.lead.en}</p>
        <ul className="cpoints">{(am ? featured.points.am : featured.points.en).map(t => <li key={t}><Check size={15} />{t}</li>)}</ul>
        <div className="cactions">
          <Link className="button primary" to={'/companion/' + featured.id}><BookOpen size={16} />{T('Read the brief', 'ማጠቃለያውን ያንብቡ')}</Link>
          <Link className="button secondary" to={'/companion/' + featured.id + '?v=full'}><FileText size={16} />{T('Full report', 'ሙሉ ሪፖርት')}</Link>
          <Link className="button secondary" to={'/ask?pub=' + featured.id}><Sparkles size={16} />{T('Ask about this report', 'ስለዚህ ሪፖርት ይጠይቁ')}</Link>
        </div>
      </div>
    </Card>

    <SectionTitle>{T('Research shelf', 'የጥናት መደርደሪያ')}</SectionTitle>
    <div className="chips ctopics" role="group" aria-label={T('Filter by topic', 'በርዕስ ይለዩ')}>{TOPICS.map(t => <button key={t} type="button" className={'chip' + (topic === t ? ' active' : '')} aria-pressed={topic === t} onClick={() => setTopic(t)}>{t === 'All' ? T('All', 'ሁሉም') : t}</button>)}</div>
    <div className="cshelf">{list.map(p => <Link key={p.id} to={'/companion/' + p.id} className="card cpub">
      <PubCover p={p} small />
      <div><span className="eyebrow">{p.code} · {p.topic}</span><h3>{am ? p.title.am : p.title.en}</h3><p>{am ? p.lead.am : p.lead.en}</p>
        <div className="cpubmeta"><span>{p.date}</span><span>{fmt(p.impact.reads)} {T('reads', 'ንባቦች')}</span><span>{p.impact.citations} {T('citations', 'ጥቅሶች')}</span><span>★ {p.impact.rating}</span></div></div>
      <ChevronRight className="cgo" size={18} />
    </Link>)}</div>

    <DatabaseSection />
    <EvidenceMap />
    <PremiumTier />
  </div>
}

// ---------- publication page ----------
export function PublicationPage() {
  const { id = '' } = useParams(); const p = pubById(id)
  return p ? <PublicationView key={p.id} p={p} /> : null
}
function PublicationView({ p }: { p: Publication }) {
  const { am, T } = useT(); const [sp] = useSearchParams()
  const [view, setView] = useState<'brief' | 'full'>(sp.get('v') === 'full' || sp.get('s') ? 'full' : 'brief')
  const [flash, setFlash] = useState(sp.get('s') || '')
  const [share, setShare] = useState(false); const [cite, setCite] = useState(false); const [shareCard, setShareCard] = useState(false); const [extraUses, setExtraUses] = useState<Use[]>([]); const [speaking, setSpeaking] = useState(false)
  useEffect(() => {
    const s = sp.get('s'); const v = sp.get('v')
    if (s) { setView('full'); setFlash(s) }
    const target = s ? 'sec-' + s : v === 'impact' ? 'impact' : ''
    if (!target) { window.scrollTo?.(0, 0); return }
    const t = window.setTimeout(() => { document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'center' }) }, 120)
    const f = window.setTimeout(() => setFlash(''), 2600)
    return () => { window.clearTimeout(t); window.clearTimeout(f) }
  }, [sp])
  useEffect(() => () => { try { window.speechSynthesis?.cancel() } catch { /* ignore */ } }, [])
  const listen = () => {
    const syn = window.speechSynthesis
    if (!syn || typeof SpeechSynthesisUtterance === 'undefined') { toast(T('Listening is not supported in this browser', 'ማዳመጥ በዚህ አሳሽ አይደገፍም')); return }
    try {
      if (speaking) { syn.cancel(); setSpeaking(false); return }
      syn.cancel(); const u = new SpeechSynthesisUtterance([p.title.en, p.lead.en, ...p.points.en].join('. '))
      u.onend = () => setSpeaking(false); u.onerror = () => setSpeaking(false); setSpeaking(true); syn.speak(u)
      window.setTimeout(() => { if (!syn.speaking && !syn.pending) setSpeaking(false) }, 1500)
    } catch { setSpeaking(false); toast(T('Listening is not supported in this browser', 'ማዳመጥ በዚህ አሳሽ አይደገፍም')) }
  }
  const data = () => { const c = p.chart; downloadCSV(p.id + '-chart-data.csv', [['Category', ...c.series.map(s => s.name + ' (' + c.unit + ')')], ...c.labels.map((l, i) => [l, ...c.series.map(s => s.values[i])]), [], ['Source', c.source], ['Period', c.period], ['Note', 'Demo figures for the EEA One prototype']]); toast(T('Chart data downloaded', 'የሠንጠረዡ መረጃ ወርዷል')) }
  const related = p.related.map(pubById).filter((x): x is Publication => !!x)
  const ask = ANSWERS.filter(a => a.cites.some(c => c.pub === p.id)).slice(0, 3)
  return <div className="page pubpage">
    <Link to="/companion" className="backlink"><ArrowLeft size={16} />{T('Research Companion', 'የጥናት አጋዥ')}</Link>
    <div className="pubhead">
      <PubCover p={p} />
      <div>
        <span className="eyebrow">{p.series} · {p.date}</span>
        <h1>{am ? p.title.am : p.title.en}</h1>
        <p className="pubauthors">{p.authors} · {p.pages} {T('pages', 'ገጾች')} · {p.topic}</p>
        <p className="publead">{am ? p.lead.am : p.lead.en}</p>
        <div className="viewtoggle" role="tablist" aria-label={T('Reading mode', 'የንባብ ዓይነት')}>
          <button role="tab" type="button" aria-selected={view === 'brief'} className={view === 'brief' ? 'on' : ''} onClick={() => setView('brief')}>{T('Plain language brief', 'ቀላል ማጠቃለያ')}</button>
          <button role="tab" type="button" aria-selected={view === 'full'} className={view === 'full' ? 'on' : ''} onClick={() => setView('full')}>{T('Full report', 'ሙሉ ሪፖርት')}</button>
        </div>
        <div className="cactions">
          <button type="button" className={'button secondary' + (speaking ? ' on' : '')} aria-pressed={speaking} onClick={listen}><Mic size={15} />{speaking ? T('Stop', 'አቁም') : T('Listen', 'ያዳምጡ')}</button>
          <button type="button" className="button secondary" onClick={() => setCite(true)}><Quote size={15} />{T('Cite this', 'ይጥቀሱ')}</button>
          <button type="button" className="button secondary" onClick={() => setShareCard(true)}><Share2 size={15} />{T('Share', 'አጋራ')}</button>
          <button type="button" className="button secondary" onClick={data}><Download size={15} />{T('Chart data', 'የሠንጠረዥ መረጃ')}</button>
          <Link className="button primary" to={'/ask?pub=' + p.id}><Sparkles size={15} />{T('Ask about this report', 'ስለዚህ ሪፖርት ይጠይቁ')}</Link>
        </div>
      </div>
    </div>

    <div className="pubbody">
      <div className="pubmain">
        {view === 'brief' ? <Card className="pubbrief">
          <h2>{T('In brief', 'በአጭሩ')}</h2>
          <ol>{(am ? p.points.am : p.points.en).map(t => <li key={t}>{t}</li>)}</ol>
          <h3>{T('Key findings for economists', 'ለኢኮኖሚስቶች ዋና ግኝቶች')}</h3>
          <ul>{p.findings.map(t => <li key={t}>{t}</li>)}</ul>
          <h3>{T('Limitations', 'ገደቦች')}</h3>
          <ul className="limits">{p.limits.map(t => <li key={t}>{t}</li>)}</ul>
          <button type="button" className="textlink" onClick={() => setView('full')}>{T('Read the full report', 'ሙሉውን ሪፖርት ያንብቡ')} <ChevronRight size={15} /></button>
        </Card> : <Card className="pubfull">
          <nav className="pubtoc" aria-label={T('Contents', 'ማውጫ')}>{p.sections.map(s => <a key={s.id} href={'#sec-' + s.id} onClick={e => { e.preventDefault(); document.getElementById('sec-' + s.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}>§{s.n} {am ? s.title.am : s.title.en}<span>p. {s.page}</span></a>)}</nav>
          {p.sections.map(s => <section key={s.id} id={'sec-' + s.id} className={'pubsec' + (flash === s.id ? ' flash' : '')}>
            <h3><span>§{s.n}</span>{am ? s.title.am : s.title.en}<small>p. {s.page}</small></h3>
            {s.body.map(t => <p key={t}>{t}</p>)}
          </section>)}
          {am && <p className="readernote">{T('', 'ሙሉው ሪፖርት በእንግሊዝኛ ታትሟል።')}</p>}
        </Card>}
        <Card className="pubchartcard"><BarChart p={p} /><button type="button" className="button secondary" onClick={data}><Download size={15} />{T('Download the data (CSV)', 'መረጃውን ያውርዱ (CSV)')}</button></Card>
        {ask.length > 0 && <Card className="pubask"><h3><Sparkles size={16} />{T('Questions this report answers', 'ይህ ሪፖርት የሚመልሳቸው ጥያቄዎች')}</h3>{ask.map(a => <Link key={a.id} className="chip" to={'/ask?q=' + encodeURIComponent(am ? a.q.am : a.q.en)}>{am ? a.q.am : a.q.en}</Link>)}</Card>}
      </div>
      <aside className="pubside">
        <ImpactPanel p={p} extra={extraUses} onAdd={u => setExtraUses(x => [...x, u])} onShare={() => setShare(true)} />
        <Card className="pubrelated"><h3>{T('Related EEA work', 'ተዛማጅ የEEA ሥራዎች')}</h3>{related.map(r => <Link key={r.id} to={'/companion/' + r.id} className="relrow"><PubCover p={r} small /><span><b>{am ? r.title.am : r.title.en}</b><small>{r.series}</small></span></Link>)}</Card>
      </aside>
    </div>
    {cite && <Sheet title={T('Cite this publication', 'ይህን ኅትመት ይጥቀሱ')} sub={p.series} onClose={() => setCite(false)}>
      <div className="reader"><p className="citebox">{citeText(p)}</p><div className="sheetactions"><button type="button" className="button primary" onClick={() => copyText(citeText(p), T('Citation copied', 'ጥቅሱ ተቀድቷል'))}><Copy size={15} />{T('Copy citation', 'ጥቅሱን ቅዳ')}</button></div></div>
    </Sheet>}
    {share && <ImpactReport p={p} extra={extraUses} onClose={() => setShare(false)} />}
    {shareCard && <ShareCard p={p} onClose={() => setShareCard(false)} />}
  </div>
}

function Spark({ v }: { v: number[] }) { const m = Math.max(...v); return <svg className="spark" viewBox="0 0 140 36" preserveAspectRatio="none" aria-hidden="true"><polyline points={v.map((x, i) => `${i * (140 / (v.length - 1))},${34 - x / m * 30}`).join(' ')} /></svg> }

function ImpactPanel({ p, onShare, extra, onAdd }: { p: Publication; onShare: () => void; extra: Use[]; onAdd: (u: Use) => void }) {
  const { T } = useT(); const i = p.impact; const [adding, setAdding] = useState(false); const [u, setU] = useState({ who: '', what: '' })
  return <Card className="impactpanel"><div id="impact" />
    <div className="impacthead"><h3><BarChart3 size={16} />{T('Impact', 'ተጽዕኖ')}</h3><Badge tone="blue">{T('Demo figures', 'የማሳያ አሃዞች')}</Badge></div>
    <div className="impactnums">
      <div><b>{fmt(i.reads)}</b><span>{T('reads', 'ንባቦች')}</span></div>
      <div><b>{fmt(i.downloads)}</b><span>{T('downloads', 'ውርዶች')}</span></div>
      <div><b>{i.citations}</b><span>{T('citations', 'ጥቅሶች')}</span></div>
      <div><b>★ {i.rating}</b><span>{i.reviews} {T('reviews', 'ግምገማዎች')}</span></div>
    </div>
    <small className="muted window">{T('Since release · to 21 Dec 2026', 'ከታተመ ጀምሮ · እስከ 21 Dec 2026')}</small>
    <Spark v={i.trend} /><small className="muted">{T('Reads per month, last 7 months', 'ወርሃዊ ንባቦች፣ ያለፉት 7 ወራት')}</small>
    <details className="defs"><summary>{T('How these are counted', 'እንዴት እንደሚቆጠሩ')}</summary><p>{T('Reads are unique opens of the brief or report. Downloads are PDF and data files. Citations are works that cite the publication, checked by the Senior Publication Officer. Practical use is reported by the user and confirmed by EEA before it appears.', 'ንባቦች ልዩ የመክፈቻ ቁጥሮች ናቸው። ውርዶች PDF እና የመረጃ ፋይሎች ናቸው። ጥቅሶች በከፍተኛ የኅትመት ባለሙያው ይረጋገጣሉ።')}</p></details>
    <h4>{T('Who reads it', 'ማን ያነበዋል')}</h4>
    <div className="audbar">{i.audience.map(([n, v], k) => <span key={n} className={'a' + k} style={{ width: v + '%' }} title={n + ' ' + v + '%'} />)}</div>
    <ul className="audlist">{i.audience.map(([n, v], k) => <li key={n}><i className={'a' + k} />{n}<b>{v}%</b></li>)}</ul>
    <h4>{T('Practical use reported', 'የተዘገበ ተግባራዊ አጠቃቀም')}</h4>
    <ul className="uses">{[...i.uses, ...extra].map((x, k) => <li key={k}><b>{x.who}</b><span>{x.what}</span></li>)}</ul>
    {adding ? <form className="addeuse" onSubmit={e => { e.preventDefault(); if (!u.who.trim() || !u.what.trim()) { toast(T('Add who used it and how', 'ማን እንደተጠቀመና እንዴት ያስገቡ')); return } onAdd({ who: u.who.trim(), what: u.what.trim() + ' (pending EEA check)' }); setU({ who: '', what: '' }); setAdding(false); toast(T('Practical use logged for review', 'ተግባራዊ አጠቃቀሙ ለግምገማ ተመዝግቧል')) }}>
      <input aria-label={T('Who used it', 'ማን ተጠቀመ')} placeholder={T('Who used it', 'ማን ተጠቀመ')} value={u.who} maxLength={80} onChange={e => setU({ ...u, who: e.target.value })} />
      <input aria-label={T('How it was used', 'እንዴት ተጠቀመ')} placeholder={T('How it was used', 'እንዴት ተጠቀመ')} value={u.what} maxLength={160} onChange={e => setU({ ...u, what: e.target.value })} />
      <div><button type="submit" className="button primary">{T('Log it', 'መዝግብ')}</button><button type="button" className="button secondary" onClick={() => setAdding(false)}>{T('Cancel', 'ሰርዝ')}</button></div>
    </form> : <button type="button" className="textlink adduse" onClick={() => setAdding(true)}><Plus size={14} />{T('Log a practical use', 'ተግባራዊ አጠቃቀም መዝግብ')}</button>}
    <button type="button" className="button primary wide" onClick={onShare}><FileText size={15} />{T('Impact report to share', 'ለማጋራት የተጽዕኖ ሪፖርት')}</button>
  </Card>
}

function impactSummary(p: Publication, extra: Use[] = []) {
  const i = { ...p.impact, uses: [...p.impact.uses, ...extra] }
  return [`Impact report: ${p.title.en} (${p.series})`, `Reads: ${fmt(i.reads)} · Downloads: ${fmt(i.downloads)} · Citations: ${i.citations} · Rating: ${i.rating} from ${i.reviews} reviews`, `Audience: ${i.audience.map(([n, v]) => n + ' ' + v + '%').join(', ')}`, 'Practical use:', ...i.uses.map(u => `• ${u.who}: ${u.what}`), 'Demo figures from EEA One.'].join('\n')
}
function ImpactReport({ p, extra, onClose }: { p: Publication; extra: Use[]; onClose: () => void }) {
  const { T } = useT(); const text = impactSummary(p, extra)
  return <Sheet title={T('Impact report', 'የተጽዕኖ ሪፖርት')} sub={p.title.en} onClose={onClose}>
    <div className="reader impactreport">
      <div className="irhead"><span className="eyebrow">Ethiopian Economics Association · Research Impact</span><h3>{p.title.en}</h3><small>{p.series} · {p.date}</small></div>
      <div className="impactnums">{[[fmt(p.impact.reads), 'Reads'], [fmt(p.impact.downloads), 'Downloads'], [String(p.impact.citations), 'Citations'], ['★ ' + p.impact.rating, p.impact.reviews + ' reviews']].map(([v, l]) => <div key={l}><b>{v}</b><span>{l}</span></div>)}</div>
      <small className="muted">Window: since release to 21 Dec 2026</small><h4>Practical use</h4><ul className="uses">{[...p.impact.uses, ...extra].map((u, k) => <li key={k}><b>{u.who}</b><span>{u.what}</span></li>)}</ul><h4>Limitations</h4><ul className="limits">{p.limits.map(t => <li key={t}>{t}</li>)}</ul>
      <p className="readernote">{T('Demo figures. In the live system these update from readership, downloads and the citation index.', 'የማሳያ አሃዞች።')}</p>
      <div className="sheetactions">
        <button type="button" className="button primary" onClick={() => copyText(text, T('Impact report copied, ready to paste', 'የተጽዕኖ ሪፖርቱ ተቀድቷል'))}><Copy size={15} />{T('Copy as text', 'እንደ ጽሑፍ ቅዳ')}</button>
        <button type="button" className="button secondary" onClick={safePrint}><Printer size={15} />{T('Save as PDF', 'እንደ PDF አስቀምጥ')}</button>
      </div>
    </div>
  </Sheet>
}

// ---------- premium tier ----------
const STAGES = ['Received', 'Editorial check', 'Editorial review', 'Published on the Companion']
const STAGES_AM = ['ደርሷል', 'የአርትዖት ፍተሻ', 'የአርትዖት ግምገማ', 'በአጋዡ ላይ ታትሟል']
function PremiumTier() {
  const { T, am } = useT()
  const [subs, setSubs] = useState<Submission[]>(loadSubs)
  const [open, setOpen] = useState(false)
  const [f, setF] = useState({ title: '', topic: '', file: '' })
  const fileRef = useRef<HTMLInputElement>(null)
  const update = (s: Submission[]) => { setSubs(s); saveSubs(s) }
  const pick = (name: string) => { if (!name) return; if (!/\.(pdf|docx?|DOCX?|PDF)$/.test(name)) { toast(T('Choose a PDF or Word file', 'PDF ወይም Word ፋይል ይምረጡ')); if (fileRef.current) fileRef.current.value = ''; return } setF(x => ({ ...x, file: name })) }
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!f.title.trim()) { toast(T('Add a title first', 'መጀመሪያ ርዕስ ያስገቡ')); return }
    if (!f.topic) { toast(T('Choose a topic', 'ርዕሰ ጉዳይ ይምረጡ')); return }
    if (!f.file) { toast(T('Choose a file or use the sample file', 'ፋይል ይምረጡ ወይም የናሙና ፋይሉን ይጠቀሙ')); return }
    update([{ id: String(Date.now()), title: f.title.trim(), topic: f.topic, file: f.file, stage: 0, when: new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }) }, ...subs])
    setF({ title: '', topic: '', file: '' }); if (fileRef.current) fileRef.current.value = ''; setOpen(false)
    toast(T('Submitted. The Editor in Chief has it now.', 'ገብቷል። አሁን በዋና አዘጋጁ እጅ ነው።'))
  }
  return <>
    <SectionTitle>{T('Join EEA', 'የEEA አባል ይሁኑ')}</SectionTitle>
    <div className="plans">
      {([
        [T('Student', 'ተማሪ'), 'Br 100', 'Br 100', T('Current student ID from a university or college', 'ከዩኒቨርሲቲ ወይም ኮሌጅ የተሰጠ የአሁኑ የተማሪ መታወቂያ')],
        [T('Associate', 'ተባባሪ'), 'Br 25', 'Br 150', T('Copy of a diploma, degree or above', 'የዲፕሎማ፣ የዲግሪ ወይም ከዚያ በላይ ቅጂ')],
        [T('Full member', 'ሙሉ አባል'), 'Br 50', 'Br 300', T('First degree, original and one copy, and two photos for the ID', 'የመጀመሪያ ዲግሪ ዋናውና አንድ ቅጂ፣ ለመታወቂያ ሁለት ፎቶ')],
        [T('Institutional', 'ተቋማዊ'), 'Br 500', 'Br 5,000', T('For organisations', 'ለድርጅቶች')],
      ] as const).map(([n, reg, fee, need]) => <Card key={n} className="plan">
        <span className="eyebrow">{n}</span><b className="price">{fee}<small> / {T('year', 'ዓመት')}</small></b>
        <ul><li><Check size={14} />{T('Registration', 'ምዝገባ')} {reg}, {T('once', 'አንድ ጊዜ')}</li><li><Check size={14} />{need}</li></ul>
      </Card>)}
    </div>
    <small className="muted planote">{T('Fees as listed on the EEA membership page (eea-et.org). Confirm current fees with EEA before paying. Payment goes to the Commercial Bank of Ethiopia account named Ethiopian Economics Association. The Research Companion stays free for everyone.', 'ክፍያዎቹ በEEA የአባልነት ገጽ (eea-et.org) እንደተዘረዘሩት ናቸው። ከመክፈልዎ በፊት የአሁኑን ክፍያ ከEEA ያረጋግጡ። ክፍያው በኢትዮጵያ ንግድ ባንክ በኢትዮጵያ ኢኮኖሚክስ ማኅበር ስም ወዳለው ሒሳብ ይገባል። የጥናት አጋዡ ለሁሉም ነጻ ነው።')}</small>
    <SectionTitle>{T('Submit an article', 'ጽሑፍ ያስገቡ')}</SectionTitle>
    <Card className="plan submitcard"><p>{T('Send a manuscript to the Ethiopian Journal of Economics. Submitting is free; the Editor in Chief checks it and sends it to double blind peer review.', 'የእጅ ጽሑፍ ለኢትዮጵያ ኢኮኖሚክስ ጆርናል ይላኩ። ማስገባት ነጻ ነው፤ ዋና አዘጋጁ ፈትሾ ለሁለትዮሽ ስውር የአቻ ግምገማ ይልካል።')}</p>
      <button type="button" className="button primary" onClick={() => setOpen(o => !o)}><Upload size={15} />{open ? T('Close form', 'ቅጹን ዝጋ') : T('Submit an article', 'ጽሑፍ ያስገቡ')}</button></Card>
    {open && <Card className="authorform"><form onSubmit={submit} noValidate>
      <label>{T('Article title', 'የጽሑፉ ርዕስ')}<input id="a-title" value={f.title} maxLength={160} onChange={e => setF({ ...f, title: e.target.value })} placeholder={T('e.g. Inflation and wages in Ethiopian towns', 'ለምሳሌ፦ በኢትዮጵያ ከተሞች የዋጋ ግሽበትና ደመወዝ')} /></label>
      <label>{T('Topic', 'ርዕሰ ጉዳይ')}<UiSelect id="a-topic" value={f.topic} onChange={v => setF({ ...f, topic: v })} options={TOPICS.slice(1)} /></label>
      <label>{T('Manuscript', 'የእጅ ጽሑፍ')}<div className="filepick"><input ref={fileRef} type="file" aria-label={T('Choose manuscript file', 'የእጅ ጽሑፍ ፋይል ይምረጡ')} accept=".pdf,.doc,.docx" onChange={e => pick(e.target.files?.[0]?.name || '')} /><button type="button" className="button secondary" onClick={() => setF({ ...f, file: 'sample-article.pdf' })}>{T('Use sample file', 'የናሙና ፋይል ተጠቀም')}</button>{f.file && <span className="filename"><FileText size={14} />{f.file}</span>}</div></label>
      <button type="submit" className="button primary"><Send size={15} />{T('Send for editorial check', 'ለአርትዖት ፍተሻ ላክ')}</button>
    </form></Card>}
    {subs.length > 0 && <Card className="subs"><h3>{T('My submissions', 'ያስገባኋቸው')}</h3>{subs.map(s => <div className="subrow" key={s.id}>
      <div><b>{s.title}</b><small>{s.topic} · {s.file} · {s.when}</small></div>
      <div className="substeps" aria-label={(am ? STAGES_AM : STAGES)[s.stage]}>{STAGES.map((_, k) => <span key={k} className={k < s.stage ? 'done' : k === s.stage ? 'now' : ''} />)}</div>
      <Badge tone={s.stage === 3 ? 'green' : 'amber'}>{(am ? STAGES_AM : STAGES)[s.stage]}</Badge>
      {s.stage < 3 && <button type="button" className="textlink" onClick={() => { update(subs.map(x => x.id === s.id ? { ...x, stage: Math.min(3, x.stage + 1) } : x)); toast(T('Moved to ', 'ተዛውሯል፦ ') + (am ? STAGES_AM : STAGES)[Math.min(3, s.stage + 1)]) }}>{T('Next stage (demo)', 'ቀጣይ ደረጃ (ማሳያ)')}</button>}
    </div>)}</Card>}
  </>
}

// ---------- research assistant ----------
type Msg = { q: string; id: string | null; lang: 'en' | 'am'; mode: 'simple' | 'econ'; office?: { a: string; link: string }; r: Result }
const OFFICE: [RegExp, (n: number) => { a: string; link: string }][] = [
  [/shock resilience|travel budget|how much is left/i, () => ({ a: 'The Macroeconomic Shock Resilience travel budget is 64% used. Br 41,600 remains. The Hawassa trip request is waiting for review.', link: '/chats/hawassa' })],
  [/waiting for me|ለኔ የሚጠብቁ|my approvals/i, n => ({ a: `There are ${n} requests waiting for your review.`, link: '/today' })],
  [/hawassa trip|hawassa request/i, () => ({ a: 'Selamawit requests Br 18,400 for a three night household survey trip. Budget use is 64%.', link: '/chats/hawassa' })],
]
const STEP_AM: Record<string, string> = { Understood: 'ተረዳሁ', Searched: 'ፈለግሁ', Kept: 'መረጥሁ', Checked: 'አረጋገጥሁ', Answered: 'መለስሁ', Declined: 'አልመለስኩም' }
const REL: Record<Relation, Bi> = { supports: { en: 'Supports', am: 'ይደግፋል' }, qualifies: { en: 'Qualifies', am: 'ያሻሽላል' }, contrasts: { en: 'Contrasts', am: 'ይቃረናል' } }

function citeOf(p: Passage) { const pub = pubById(p.pub)!; return { to: `/companion/${p.pub}${p.secN ? '?s=' + p.section : ''}`, label: `${pub.code} · ${p.secN ? '§' + p.secN + ' ' : ''}${p.secTitle} · p. ${p.page}` } }

export function ResearchAssistant() {
  const { state } = useDemo(); const { am, T } = useT(); const [sp, setSp] = useSearchParams()
  const [q, setQ] = useState(''); const [msgs, setMsgs] = useState<Msg[]>([]); const [thinking, setThinking] = useState<Result | null>(null); const [tick, setTick] = useState(0)
  const [sheet, setSheet] = useState<{ kind: 'brief' | 'audit'; r: Result } | null>(null)
  const pubHint = sp.get('pub') || undefined; const hintPub = pubHint ? pubById(pubHint) : undefined
  const endRef = useRef<HTMLDivElement>(null); const timer = useRef<number[]>([])
  const waiting = state.requests.filter(r => isOpenFor(r, state.persona)).length
  const run = (text: string) => {
    const t = text.trim(); if (!t || thinking) return
    const lang: 'en' | 'am' = isAmharic(t) ? 'am' : 'en'
    const r = analyze(t, pubHint)
    const off = r.reason !== 'forecast' ? OFFICE.find(([re]) => re.test(t))?.[1](waiting) : undefined
    setQ(''); setThinking(r); setTick(0)
    timer.current = [1, 2, 3, 4].map(k => window.setTimeout(() => setTick(k), k * 160))
    timer.current.push(window.setTimeout(() => { setMsgs(m => [...m, { q: t, id: r.reviewed?.id ?? null, lang, mode: 'simple', office: off, r }]); setThinking(null) }, 820))
  }
  useEffect(() => { const pre = sp.get('q'); if (pre) { run(pre); const n = new URLSearchParams(sp); n.delete('q'); setSp(n, { replace: true }) } }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => timer.current.forEach(x => window.clearTimeout(x)), [])
  useEffect(() => { endRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'end' }) }, [msgs.length, !!thinking])
  const setMode = (i: number, mode: Msg['mode']) => setMsgs(m => m.map((x, k) => k === i ? { ...x, mode } : x))
  const setLang = (i: number, lang: Msg['lang']) => setMsgs(m => m.map((x, k) => k === i ? { ...x, lang } : x))
  const suggestions = useMemo(() => { const own = pubHint ? ANSWERS.filter(a => a.cites.some(c => c.pub === pubHint)) : []; return [...own, ...ANSWERS.filter(a => !own.includes(a))].slice(0, 5) }, [pubHint])
  const open = [{ en: 'Does fertilizer timing matter for teff yields?', am: 'የማዳበሪያ ወቅት ለጤፍ ምርት ለውጥ ያመጣል?' }, { en: 'What did the wheat subsidy do to bread prices?', am: 'የስንዴ ድጎማ በዳቦ ዋጋ ላይ ምን አደረገ?' }]
  return <div className="page assistantpage researchai">
    <PageHead title={T('Research assistant', 'የጥናት ረዳት')} sub={T('Answers come only from published EEA research. Every claim is a quote with its page, every figure is checked against the source, and every answer shows how it was built.', 'መልሶቹ ከታተሙ የEEA ጥናቶች ብቻ ይመጣሉ። እያንዳንዱ ሐሳብ ከገጹ ጋር የተጠቀሰ ነው፣ እያንዳንዱ አኃዝ ከምንጩ ጋር ይረጋገጣል።')} />
    <div className="aibadges"><Badge tone="blue">{T('Searches', 'ይፈልጋል በ')} {PASSAGES.length} {T('passages in', 'ክፍሎች፣')} {PUBLICATIONS.length} {T('EEA publications', 'የEEA ኅትመቶች')}</Badge><Badge tone="green">English · አማርኛ</Badge><Badge tone="gray">{T('Works offline, no guessing', 'ያለ ኢንተርኔት ይሠራል፣ አይገምትም')}</Badge>{hintPub && <Badge tone="amber">{T('Focused on', 'ትኩረት፦')} {hintPub.code}</Badge>}</div>
    <div className="assistantchat">
      <div className="answer"><span className="botavatar"><Sparkles /></span><p>{T('Ask a question about Ethiopia\'s economy in English or Amharic. I search every passage of EEA research, answer only with what the publications say, and tell you plainly when they do not answer it.', 'ስለ ኢትዮጵያ ኢኮኖሚ በእንግሊዝኛ ወይም በአማርኛ ይጠይቁ። የEEA ጥናቶችን ሁሉ እፈልጋለሁ፣ ኅትመቶቹ የሚሉትን ብቻ እመልሳለሁ፣ መልስ ከሌላቸውም በግልጽ እነግርዎታለሁ።')}</p></div>
      {msgs.map((m, i) => { const a = m.id ? answerById(m.id) : null; const r = m.r; return <div key={i}>
        <div className="useranswer">{m.q}</div>
        <div className="answer"><span className="botavatar"><Sparkles /></span>
          <div className="aiflow">
            {m.office ? <div className="aicard"><p>{m.office.a}</p><Link className="textlink" to={m.office.link}>{T('Open related record', 'ተዛማጅ መዝገብ ክፈት')} <ChevronRight size={15} /></Link></div> : <>
            <Steps r={r} />
            {r.decision === 'reviewed' && a ? <AnswerCard a={a} m={m} onMode={md => setMode(i, md)} onLang={l => setLang(i, l)} onFollow={id => { const f = answerById(id); if (f) run(m.lang === 'am' ? f.q.am : f.q.en) }} />
              : r.decision === 'assembled' ? <Assembled r={r} />
              : <Abstain r={r} onAsk={x => run(x)} />}
            {r.extra.length > 0 && <div className="aiextra"><small>{T('Also found in other EEA publications', 'በሌሎች የEEA ኅትመቶችም የተገኘ')}</small><ol className="claims">{r.extra.map(h => { const c = citeOf(h.p); return <li key={h.p.id}><blockquote>{h.p.text}</blockquote><Link className="citechip" to={c.to}>{c.label}</Link></li> })}</ol></div>}
            {r.decision === 'reviewed' && <NumberCheck r={r} />}
            {r.quotedFigures && <p className="quotednote"><Quote size={14} />{T('Figures above are quoted word for word from the cited pages. They are not recalculated, so open the source to check context and units.', 'ከላይ ያሉት አኃዞች ከምንጩ ገጾች ቃል በቃል የተጠቀሱ ናቸው።')}</p>}
            {r.related && <div className="relatedans"><small>{T('An editor reviewed answer exists for a related question', 'ለተዛማጅ ጥያቄ በአርታኢ የተገመገመ መልስ አለ')}</small><button type="button" className="chip" onClick={() => run(m.lang === 'am' ? r.related!.q.am : r.related!.q.en)}>{m.lang === 'am' ? r.related.q.am : r.related.q.en}</button></div>}
            {r.evidence && <EvidenceView ev={r.evidence} />}
            {r.decision !== 'abstain' && r.limits.length > 0 && <div className="ailimits"><small>{T('Limits of this evidence', 'የዚህ ማስረጃ ገደቦች')}</small><ul>{r.limits.map(l => <li key={l.id}>{l.text} <span className="muted">({pubById(l.pub)?.code})</span></li>)}</ul></div>}
            <div className="aitools">
              {r.decision !== 'abstain' && <button type="button" className="button secondary small" onClick={() => setSheet({ kind: 'brief', r })}><FileText size={15} />{T('Write a brief', 'አጭር ማስታወሻ ጻፍ')}</button>}
              <button type="button" className="button ghost small" onClick={() => setSheet({ kind: 'audit', r })}><ListChecks size={15} />{T('How this answer was built', 'ይህ መልስ እንዴት እንደተዘጋጀ')}</button>
              {r.reason !== 'forecast' && <Link className="button ghost small" to={`/desk?q=${encodeURIComponent(m.q)}`}><Globe size={15} />{T('Find outside research', 'የውጭ ጥናቶችን ፈልግ')}</Link>}
            </div></>}
          </div>
        </div>
      </div> })}
      {thinking && <div className="answer"><span className="botavatar"><Sparkles /></span><div className="thinking steplive">{thinking.steps.slice(0, tick + 1).map((s, k) => <span key={s.label} className={k === tick ? 'now' : 'done'}>{k < tick ? <Check size={14} /> : <Search size={14} />}<b>{am ? STEP_AM[s.label] ?? s.label : s.label}</b> {s.detail}</span>)}</div></div>}
      <div ref={endRef} />
    </div>
    <div className="examples">{suggestions.map(a => <button type="button" className="chip" key={a.id} onClick={() => run(am ? a.q.am : a.q.en)}>{am ? a.q.am : a.q.en}</button>)}{open.map(o => <button type="button" className="chip open" key={o.en} title={T('Not a prepared answer: assembled live from the passages', 'የተዘጋጀ መልስ አይደለም')} onClick={() => run(am ? o.am : o.en)}>{am ? o.am : o.en}</button>)}<button type="button" className="chip offcorpus" title={T('A question with no source, to show the assistant will not guess', 'ምንጭ የሌለው ጥያቄ')} onClick={() => run(am ? OFF_CORPUS.am : OFF_CORPUS.en)}>{am ? OFF_CORPUS.am : OFF_CORPUS.en}</button></div>
    <form className="askinput" onSubmit={e => { e.preventDefault(); run(q) }}>
      <input aria-label={T('Your question', 'ጥያቄዎ')} placeholder={T('Ask anything in English or Amharic…', 'በእንግሊዝኛ ወይም በአማርኛ ይጠይቁ…')} value={q} maxLength={300} onChange={e => setQ(e.target.value)} />
      <button type="submit" className="button primary" aria-label={T('Send', 'ላክ')} disabled={!!thinking}><Send size={16} /></button>
    </form>
    {sheet?.kind === 'brief' && <BriefSheet r={sheet.r} onClose={() => setSheet(null)} />}
    {sheet?.kind === 'audit' && <AuditSheet r={sheet.r} onClose={() => setSheet(null)} />}
  </div>
}

function Steps({ r }: { r: Result }) {
  const { am } = useT()
  return <details className="aisteps"><summary>{r.steps.map(s => <span key={s.label} className={s.label === 'Declined' ? 'no' : ''}>{s.label === 'Declined' ? <X size={12} /> : <Check size={12} />}{am ? STEP_AM[s.label] ?? s.label : s.label}</span>)}</summary>
    <ol>{r.steps.map(s => <li key={s.label}><b>{am ? STEP_AM[s.label] ?? s.label : s.label}</b> {s.detail}</li>)}</ol></details>
}

function Assembled({ r }: { r: Result }) {
  const { am, T } = useT()
  return <div className="aicard assembled">
    <div className="aibadgeline"><Badge tone="amber">{T('Assembled from sources, not editor reviewed', 'ከምንጮች የተሰበሰበ፣ በአርታኢ ያልተገመገመ')}</Badge>{am && <small className="muted">{T('', 'ጥቅሶቹ እንደታተሙት በእንግሊዝኛ ቀርበዋል')}</small>}</div>
    <p className="ailead">{T('Here is what EEA publications say, in their own words:', 'የEEA ኅትመቶች በራሳቸው ቃል የሚሉት፦')}</p>
    <ol className="claims">{r.claims.map((h, k) => { const c = citeOf(h.p); return <li key={h.p.id}><blockquote>{h.p.text}</blockquote><Link className="citechip" to={c.to}><b>[{k + 1}]</b>{c.label}</Link></li> })}</ol>
    <div className="understood"><small>{T('Understood as', 'የተረዳሁት')}</small>{r.understood.length ? r.understood.map(c => <span key={c.id} className="tagchip">{am ? c.label.am : r.lang === 'am' ? c.label.am + ' · ' + c.label.en : c.label.en}</span>) : <span className="muted">{r.terms.join(', ')}</span>}<span className="muted">· {T('coverage', 'ሽፋን')} {Math.round(r.coverage * 100)}%</span></div>
  </div>
}

function Abstain({ r, onAsk }: { r: Result; onAsk: (q: string) => void }) {
  const { am, T } = useT()
  const why = r.reason === 'forecast' ? T('This asks for a forecast of a local price at a future date. EEA publications do not make forecasts like that, and I will not invent one.', 'ይህ ለወደፊት ቀን የአካባቢ ዋጋ ትንበያ ይጠይቃል። የEEA ኅትመቶች እንዲህ ዓይነት ትንበያ አይሰጡም፣ እኔም አልፈጥርም።')
    : r.reason === 'thin' ? T('The EEA publications in this collection only touch on part of this question, so an answer would be a guess. I will not answer without a source.', 'በዚህ ስብስብ ያሉ የEEA ኅትመቶች የጥያቄውን ከፊል ብቻ ይነካሉ፤ መልስ መስጠት መገመት ይሆናል።')
      : T('Nothing in the EEA publications in this collection matches this question, and I will not answer without a source.', 'በዚህ ስብስብ ባሉ የEEA ኅትመቶች ውስጥ ከዚህ ጥያቄ ጋር የሚዛመድ የለም፤ ምንጭ የሌለው መልስ አልሰጥም።')
  return <div className="nomatch">
    <p>{why}</p>
    {r.nearest.length > 0 && <div className="nearest"><small>{T('Closest passage found, shown so you can judge, not as an answer', 'የተገኘው ቅርብ ክፍል፣ እንደ መልስ ሳይሆን ለማመዛዘን')}</small>{r.nearest.slice(0, 1).map(h => { const c = citeOf(h.p); return <div key={h.p.id}><blockquote>{h.p.text}</blockquote><Link className="citechip" to={c.to}>{c.label}</Link></div> })}</div>}
    <small>{T('Questions the collection can answer:', 'ስብስቡ የሚመልሳቸው ጥያቄዎች፦')}</small>
    <div className="followups">{ANSWERS.slice(0, 3).map(f => <button type="button" key={f.id} className="chip" onClick={() => onAsk(am ? f.q.am : f.q.en)}>{am ? f.q.am : f.q.en}</button>)}</div>
  </div>
}

function NumberCheck({ r }: { r: Result }) {
  const { T } = useT()
  if (!r.numbers.length) return null
  const ok = r.numbers.filter(n => n.status !== 'unmatched').length
  return <details className="numcheck"><summary><Badge tone={ok === r.numbers.length ? 'green' : 'red'}>{ok === r.numbers.length ? <Check size={13} /> : null}{ok} {T('of', 'ከ')} {r.numbers.length} {T('figures traced to the source text', 'አኃዞች ከምንጩ ጋር ተገናኝተዋል')}</Badge></summary>
    <div className="numgrid">{r.numbers.map(n => <span key={n.value} className={'num ' + n.status}><b>{n.value}</b><small>{n.status === 'source' ? (n.how ?? T('in the cited text', 'በምንጩ ውስጥ')) : n.status === 'rounded' ? n.how : n.status === 'computed' ? T('computed', 'የተሰላ') + ': ' + n.how : T('not found, check', 'አልተገኘም')}</small></span>)}</div>
  </details>
}

function EvidenceView({ ev }: { ev: NonNullable<Result['evidence']> }) {
  const { am, T } = useT()
  const pubs = new Set(ev.hits.map(h => h.p.pub)).size
  const cols: Relation[] = ['supports', 'qualifies', 'contrasts']
  return <div className="evview">
    <div className="evhead"><small>{T('Evidence map for the claim', 'ለዚህ ሐሳብ የማስረጃ ካርታ')}</small><b>“{am ? ev.claim.claim.am : ev.claim.claim.en}”</b>
      <div className="evbar" aria-hidden="true">{cols.map(c => { const n = ev.hits.filter(h => h.rel === c).length; return n ? <i key={c} className={c} style={{ flex: n }} /> : null })}</div>
      <small className="muted">{ev.hits.length} {T('reviewed passages from', 'የተገመገሙ ክፍሎች ከ')} {pubs} {T('EEA publications in this demo collection. Counts are not a vote: read the passages.', 'በዚህ ማሳያ ስብስብ ያሉ የEEA ኅትመቶች። ቁጥሩ ድምፅ አይደለም፤ ክፍሎቹን ያንብቡ።')}</small></div>
    <div className="evcols">{cols.map(c => { const hs = ev.hits.filter(h => h.rel === c); return <div key={c} className={'evcol ' + c}><h4>{am ? REL[c].am : REL[c].en} <span>{hs.length}</span></h4>{hs.map(h => { const ci = citeOf(h.p); return <Link key={h.p.id} to={ci.to} className="evitem"><span>{h.note}</span><small>{ci.label}</small></Link> })}{!hs.length && <p className="muted">{T('None in this collection', 'በዚህ ስብስብ የለም')}</p>}</div> })}</div>
  </div>
}

function BriefSheet({ r, onClose }: { r: Result; onClose: () => void }) {
  const { T } = useT(); const [aud, setAud] = useState<Audience>('minister')
  const b = brief(r, aud)
  const auds: [Audience, string, string][] = [['minister', 'Minister', 'ሚኒስትር'], ['journalist', 'Journalist', 'ጋዜጠኛ'], ['student', 'Student', 'ተማሪ']]
  return <Sheet title={T('Brief from this answer', 'ከዚህ መልስ አጭር ማስታወሻ')} sub={T('Same evidence, written for a different reader. Wording changes, findings and limits do not.', 'ያው ማስረጃ ለተለያዩ አንባቢዎች። አጻጻፉ ይቀየራል፣ ግኝቶቹና ገደቦቹ አይቀየሩም።')} onClose={onClose}>
    <div className="reader">
      <div className="viewtoggle">{auds.map(([k, en, amh]) => <button type="button" key={k} className={aud === k ? 'on' : ''} aria-pressed={aud === k} onClick={() => setAud(k)}>{T(en, amh)}</button>)}</div>
      <div className="briefdoc"><h3>{b.title}</h3>{b.blocks.map(x => <section key={x.h}><h4>{x.h}</h4><ul>{x.items.map((it, k) => <li key={k}>{it}</li>)}</ul></section>)}<small className="muted">{T('Prepared with the EEA Research Companion from EEA publications. Demo corpus, illustrative figures.', 'ከEEA ኅትመቶች በጥናት ረዳቱ የተዘጋጀ። የማሳያ መረጃ።')}</small></div>
      <div className="sheetactions"><button type="button" className="button primary" onClick={() => copyText(b.text, T('Brief copied', 'ማስታወሻው ተቀድቷል'))}><Copy size={15} />{T('Copy brief', 'ቅዳ')}</button><button type="button" className="button secondary" onClick={safePrint}><Printer size={15} />{T('Print', 'አትም')}</button></div>
    </div>
  </Sheet>
}

function AuditSheet({ r, onClose }: { r: Result; onClose: () => void }) {
  const { T } = useT()
  const top = (r.audit.retrieval as { top: { id: string; score: number; matched: string[] }[] }).top
  const max = top[0]?.score || 1
  const json = JSON.stringify(r.audit, null, 2)
  return <Sheet title={T('How this answer was built', 'ይህ መልስ እንዴት እንደተዘጋጀ')} sub={T('The same question always gives the same answer. This record lets anyone repeat and check it.', 'ተመሳሳይ ጥያቄ ሁልጊዜ ተመሳሳይ መልስ ይሰጣል። ይህ መዝገብ ማንም እንዲደግመውና እንዲያረጋግጠው ያስችላል።')} onClose={onClose}>
    <div className="reader audit">
      <ol className="auditsteps">{r.steps.map(s => <li key={s.label}><b>{s.label}</b><span>{s.detail}</span></li>)}</ol>
      <h4>{T('Ranked passages', 'ደረጃ የተሰጣቸው ክፍሎች')}</h4>
      {top.length ? <div className="rankbars">{top.map(t => { const p = passageById(t.id)!; const used = (r.audit.answer_sources as string[]).some(x => t.id === x || t.id.startsWith(x + ':')); return <div key={t.id} className={'rankrow' + (used ? ' used' : '')}><span className="rid">{pubById(p.pub)?.code} · {p.secTitle}</span><span className="rbar"><i style={{ width: Math.max(4, t.score / max * 100) + '%' }} /></span><span className="rscore">{t.score.toFixed(2)}</span><small>{T('matched', 'የተዛመዱ')}: {t.matched.join(', ')}{used ? ' · ' + T('used in answer', 'በመልሱ ውስጥ') : ''}</small></div> })}</div> : <p className="muted">{T('No passage matched any word of the question.', 'ከጥያቄው ቃላት ጋር የተዛመደ ክፍል የለም።')}</p>}
      <details><summary>{T('Full audit record (JSON)', 'ሙሉ መዝገብ (JSON)')}</summary><pre className="auditjson">{json}</pre></details>
      <div className="sheetactions"><button type="button" className="button primary" onClick={() => copyText(json, T('Audit record copied', 'መዝገቡ ተቀድቷል'))}><Copy size={15} />{T('Copy audit record', 'መዝገቡን ቅዳ')}</button></div>
    </div>
  </Sheet>
}

function AnswerCard({ a, m, onMode, onLang, onFollow }: { a: Answer; m: Msg; onMode: (x: Msg['mode']) => void; onLang: (x: Msg['lang']) => void; onFollow: (id: string) => void }) {
  const text = (m.mode === 'simple' ? a.simple : a.econ)[m.lang]
  const am = m.lang === 'am'
  return <div className="aicard">
    <div className="aimodes" role="group" aria-label="Answer style">
      <button type="button" className={m.mode === 'simple' ? 'on' : ''} aria-pressed={m.mode === 'simple'} onClick={() => onMode('simple')}>{am ? 'በቀላሉ አብራራ' : 'Explain simply'}</button>
      <button type="button" className={m.mode === 'econ' ? 'on' : ''} aria-pressed={m.mode === 'econ'} onClick={() => onMode('econ')}>{am ? 'ለኢኮኖሚስቶች' : 'For economists'}</button>
      <button type="button" className="langswap" onClick={() => onLang(am ? 'en' : 'am')}>{am ? 'English' : 'አማርኛ'}</button>
    </div>
    <p>{text}</p>
    {a.table && <div className="evscroll"><table className="aitable"><thead><tr>{a.table.head.map(h => <th key={h}>{h}</th>)}</tr></thead><tbody>{a.table.rows.map((r, k) => <tr key={k}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table></div>}
    <div className="cites"><small>{am ? 'ምንጮች' : 'Sources'}</small>{a.cites.map((c, k) => { const p = pubById(c.pub); const s = p?.sections.find(x => x.id === c.section); if (!p || !s) return null; return <Link key={k} className="citechip" to={`/companion/${p.id}?s=${s.id}`}><b>[{k + 1}]</b>{p.code} · §{s.n} {am ? s.title.am : s.title.en} · p. {s.page}</Link> })}</div>
    <div className="followups"><small>{am ? 'ተከታይ ጥያቄዎች' : 'Follow up'}</small>{a.follow.map(id => { const f = answerById(id); return f ? <button type="button" key={id} className="chip" onClick={() => onFollow(id)}>{am ? f.q.am : f.q.en}</button> : null })}</div>
  </div>
}

// ---------- Telegram ready share card ----------
function ShareCard({ p, onClose }: { p: Publication; onClose: () => void }) {
  const { am } = useT(); const [lang, setLang] = useState<'en' | 'am'>(am ? 'am' : 'en')
  const link = (() => { try { return location.origin + location.pathname + '#/companion/' + p.id } catch { return 'https://eea-et.org' } })()
  const text = [lang === 'am' ? p.title.am : p.title.en, '', ...(lang === 'am' ? p.points.am : p.points.en).map(t => '• ' + t), '', (lang === 'am' ? 'ሙሉውን ያንብቡ፦ ' : 'Read more: ') + link, lang === 'am' ? 'የኢትዮጵያ ኢኮኖሚክስ ማኅበር' : 'Ethiopian Economics Association'].join('\n')
  const tg = 'https://t.me/share/url?url=' + encodeURIComponent(link) + '&text=' + encodeURIComponent(text.split('\n\n' + (lang === 'am' ? 'ሙሉውን' : 'Read more'))[0])
  return <Sheet title={lang === 'am' ? 'ለማጋራት የተዘጋጀ' : 'Share card'} sub={lang === 'am' ? 'ለቴሌግራም፣ ለኢሜይልና ለኤስኤምኤስ ዝግጁ' : 'Ready for Telegram, email and SMS. Light enough for slow connections.'} onClose={onClose}>
    <div className="reader">
      <div className="viewtoggle"><button type="button" className={lang === 'en' ? 'on' : ''} aria-pressed={lang === 'en'} onClick={() => setLang('en')}>English</button><button type="button" className={lang === 'am' ? 'on' : ''} aria-pressed={lang === 'am'} onClick={() => setLang('am')}>አማርኛ</button></div>
      <div className="sharecard"><span className="eyebrow">EEA · {p.code}</span><b>{lang === 'am' ? p.title.am : p.title.en}</b><ul>{(lang === 'am' ? p.points.am : p.points.en).map(t => <li key={t}>{t}</li>)}</ul><small>{link}</small></div>
      <small className="muted">{text.length} {lang === 'am' ? 'ፊደላት' : 'characters'} · {lang === 'am' ? 'ምስል የለም፣ በዝግተኛ ኢንተርኔት ይሠራል' : 'no images, opens on slow connections'}</small>
      <div className="sheetactions">
        <button type="button" className="button primary" onClick={() => copyText(text, lang === 'am' ? 'ጽሑፉ ተቀድቷል' : 'Copied, ready to paste in Telegram')}><Copy size={15} />{lang === 'am' ? 'ቅዳ' : 'Copy text'}</button>
        <a className="button secondary" href={tg} target="_blank" rel="noopener noreferrer"><Send size={15} />{lang === 'am' ? 'በቴሌግራም ክፈት' : 'Open in Telegram'}</a>
      </div>
    </div>
  </Sheet>
}

// ---------- statistical database and evidence map (home) ----------
function DatabaseSection() {
  const { T } = useT(); const [open, setOpen] = useState('')
  return <>
    <SectionTitle>{T('EEA Statistical Database', 'የEEA ስታቲስቲክስ የመረጃ ቋት')}</SectionTitle>
    <Card className="dbcard">
      <div className="dbhead"><Database size={22} /><div><b>{DATABASE.total} {T('datasets across', 'የመረጃ ስብስቦች በ')} {DATABASE.themes.length} {T('themes', 'ጭብጦች')}</b><small>{T('As listed on the EEA member platform. In EEA One, each dataset links to the publications that use it.', 'በEEA የአባላት መድረክ ላይ እንደተዘረዘረው።')}</small></div></div>
      <div className="dbthemes">{DATABASE.themes.map(t => <button type="button" key={t.name} className={'dbtheme' + (open === t.name ? ' on' : '')} aria-expanded={open === t.name} onClick={() => setOpen(open === t.name ? '' : t.name)}><b>{t.count}</b><span>{t.name}</span><i style={{ width: Math.max(6, t.count / 51 * 100) + '%' }} /></button>)}</div>
      {open && <div className="dbopen">{(DATABASE.themes.find(t => t.name === open)?.sample.length ? DATABASE.themes.find(t => t.name === open)!.sample.map(x => <span key={x} className="dbset"><FileText size={14} />{x}</span>) : <span className="muted">{T('Dataset titles open on the member platform.', 'የመረጃ ስብስቦቹ ርዕሶች በአባላት መድረክ ላይ ይከፈታሉ።')}</span>)}</div>}
      <a className="textlink" href={DATABASE.url} target="_blank" rel="noopener noreferrer">{T('Open the database on the EEA member platform', 'የመረጃ ቋቱን በEEA የአባላት መድረክ ይክፈቱ')} <ExternalLink size={14} /></a>
    </Card>
  </>
}
function EvidenceMap() {
  const { T, am } = useT()
  const topics = Array.from(new Set(ANSWERS.map(a => a.id)))
  return <>
    <SectionTitle>{T('What the assistant reads', 'ረዳቱ የሚያነበው')}</SectionTitle>
    <Card className="evmap">
      <p className="muted">{T('The assistant answers only from these publications. Each dot is a question it can answer with a cited section. Anything else gets an honest "no source" reply.', 'ረዳቱ የሚመልሰው ከእነዚህ ኅትመቶች ብቻ ነው። ሌላው ሁሉ ምንጭ የለም የሚል መልስ ያገኛል።')}</p>
      <div className="evscroll"><table><thead><tr><th>{T('Publication', 'ኅትመት')}</th>{topics.map(id => <th key={id} title={answerById(id)?.q.en}>{(am ? answerById(id)?.q.am : answerById(id)?.q.en)?.replace(/\?$/, '').split(' ').slice(0, 3).join(' ')}…</th>)}</tr></thead>
        <tbody>{PUBLICATIONS.map(p => <tr key={p.id}><td><Link to={'/companion/' + p.id}>{p.code} · {(am ? p.title.am : p.title.en).slice(0, 34)}{(am ? p.title.am : p.title.en).length > 34 ? '…' : ''}</Link></td>{topics.map(id => <td key={id}>{answerById(id)?.cites.some(c => c.pub === p.id) ? <i className="evdot" aria-label="cited" /> : null}</td>)}</tr>)}</tbody></table></div>
    </Card>
  </>
}

// ---------- research workspace (project page) ----------
const MILESTONES: Record<string, [string, string, string, number][]> = {
  macro: [['Concept note approved', 'Director, Research and Policy Analysis', 'Aug 2026', 2], ['Ethics and data permissions', 'Research Project Coordinator', 'Sep 2026', 2], ['Fieldwork, Hawassa household survey', 'Team Leader Macroeconomy', 'Jan 2027', 1], ['Analysis and internal review', 'Team Leader Macroeconomy', 'Mar 2027', 0], ['External peer review', 'Editor in Chief', 'Apr 2027', 0], ['Publication and launch', 'Senior Publication Officer', 'Jun 2027', 0]],
  health: [['Concept note approved', 'Director, Research and Policy Analysis', 'Jun 2026', 2], ['Ethics and data permissions', 'Research Project Coordinator', 'Jul 2026', 2], ['Facility survey', 'Office of Welfare and Human Development', 'Nov 2026', 2], ['Analysis and internal review', 'Office of Welfare and Human Development', 'Jan 2027', 1], ['Policy dialogue', 'Director, Partnership and Communication', 'Mar 2027', 0]],
  dpi: [['Concept note approved', 'Director, Research and Policy Analysis', 'Jul 2026', 2], ['Literature and data review', 'Team Leader Trade and Industrial Development', 'Oct 2026', 2], ['Stakeholder interviews', 'Research Project Coordinator', 'Feb 2027', 1], ['Working paper', 'Team Leader Trade and Industrial Development', 'May 2027', 0]],
}
const OUTPUTS: Record<string, string[]> = { macro: ['qmu', 'fx'], health: ['food'], dpi: ['see'] }
export function ResearchWorkspace({ id }: { id: string }) {
  const ms = MILESTONES[id] || MILESTONES.macro; const done = ms.filter(m => m[3] === 2).length
  const [checks, setChecks] = useState<Record<string, boolean>>({ 'Consent form approved': true, 'Data stored on EEA servers only': true, 'Personal data removed before sharing': false, 'Data and code archived for replication': false })
  return <div className="workspace">
    <SectionTitle>Research workspace</SectionTitle>
    <Card className="wscard">
      <div className="wshead"><b>From proposal to publication</b><span>{done} of {ms.length} milestones done</span></div>
      <ol className="milestones">{ms.map(([t, owner, when, st]) => <li key={t} className={st === 2 ? 'done' : st === 1 ? 'now' : ''}><i>{st === 2 ? <Check size={13} /> : null}</i><div><b>{t}</b><small>{owner} · {when}</small></div><Badge tone={st === 2 ? 'green' : st === 1 ? 'amber' : 'blue'}>{st === 2 ? 'Done' : st === 1 ? 'In progress' : 'Planned'}</Badge></li>)}</ol>
    </Card>
    <Card className="wscard">
      <div className="wshead"><b>Ethics and data safeguards</b><span>{Object.values(checks).filter(Boolean).length} of {Object.keys(checks).length}</span></div>
      {Object.entries(checks).map(([k, v]) => <label key={k} className="wscheck"><input type="checkbox" checked={v} onChange={e => setChecks({ ...checks, [k]: e.target.checked })} />{k}</label>)}
    </Card>
    <Card className="wscard">
      <div className="wshead"><b>Outputs on the Research Companion</b></div>
      {(OUTPUTS[id] || []).map(pid => { const p = pubById(pid); return p ? <Link key={pid} to={'/companion/' + pid} className="relrow"><PubCover p={p} small /><span><b>{p.title.en}</b><small>{p.series} · {fmt(p.impact.reads)} reads</small></span></Link> : null })}
    </Card>
  </div>
}

// ---------- editorial review (publications pipeline) ----------
const REVIEW: [string, string, string][] = [
  ['Reviewer 1', 'Section 2: say which CPI basket weights were used for the food series.', 'Added a note on the 2016 basket weights.'],
  ['Reviewer 1', 'The outlook range needs the assumptions stated next to it.', 'Assumptions now listed under the range.'],
  ['Reviewer 2', 'Chart 3 mixes year on year and quarter on quarter changes.', ''],
  ['Editor in Chief', 'Check every figure against the data annex before layout.', ''],
]
export function EditorialReview({ onClose, onApprove }: { onClose: () => void; onApprove: () => void }) {
  const [resp, setResp] = useState(REVIEW.map(r => r[2]))
  const [checks, setChecks] = useState<Record<string, boolean>>({ 'Figures match the data annex': false, 'References checked': true, 'Plain language brief written': true, 'Amharic summary reviewed': false })
  const open = resp.filter(r => !r.trim()).length; const unchecked = Object.values(checks).filter(v => !v).length
  return <Sheet title="Editorial review" sub="Quarterly Macroeconomic Update · with the Editor in Chief" onClose={onClose}>
    <div className="reader review">
      <h4>Reviewer comments and responses</h4>
      {REVIEW.map(([who, c], k) => <div key={k} className={'revrow' + (resp[k].trim() ? ' answered' : '')}><small>{who}</small><p>{c}</p><textarea aria-label={'Response to comment ' + (k + 1)} placeholder="Write the author response…" value={resp[k]} maxLength={300} onChange={e => setResp(resp.map((x, j) => j === k ? e.target.value : x))} /></div>)}
      <h4>Release checklist</h4>
      {Object.entries(checks).map(([k, v]) => <label key={k} className="wscheck"><input type="checkbox" checked={v} onChange={e => setChecks({ ...checks, [k]: e.target.checked })} />{k}</label>)}
      <div className="sheetactions"><button type="button" className="button primary" onClick={() => { if (open) { toast(open + (open === 1 ? ' comment still needs' : ' comments still need') + ' a response'); return } if (unchecked) { toast('Finish the release checklist first'); return } onApprove() }}><Check size={15} />Approve for layout</button></div>
    </div>
  </Sheet>
}
