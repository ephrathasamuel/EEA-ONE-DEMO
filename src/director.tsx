import { Link } from 'react-router-dom'
import { AlertTriangle, Check, CalendarDays, FileDown, BookOpen, Activity, Inbox } from 'lucide-react'
import { useDemo, people, isOpenFor, canSeeRequest } from './state/store'
import type { Request } from './state/store'

/* The Executive Director's desk: decisions first, then exceptions, each linked to its record.
   Every figure here is demo data and is labelled as such. */

export type Project = readonly [string, string, string, string, number, number] // id, name, funder, period, budget, spent
const DAY = 86400000
const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d }
const inDays = (n: number) => new Date(today().getTime() + n * DAY)
const fmtDay = (d: Date) => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
const br = (n: number) => 'Br ' + Math.round(n).toLocaleString('en-US')
const roleOf = (id: string) => people.find(p => p.id === id)?.role.split(',')[0] || id
const nameOf = (id: string) => people.find(p => p.id === id)?.name || id

// Project calendar: the Ethiopian fiscal year starts on 8 July (Hamle 1).
function timeElapsed(period: string) {
  const m = period.match(/(\d{4}) to (\d{4})/); if (!m) return 0
  const start = new Date(+m[1], 6, 8).getTime(), end = new Date(+m[2], 6, 7).getTime()
  return Math.max(0, Math.min(1, (Date.now() - start) / (end - start)))
}
const PIPE_STAGES = ['Submitted', 'Editorial screening', 'Peer review', 'Editor decision', 'Published'] as const
const PIPELINE: { title: string; author: string; stage: typeof PIPE_STAGES[number]; since: number; limit: number }[] = [
  { title: 'Remittances and household resilience in Amhara', author: 'Selamawit Abebe', stage: 'Peer review', since: 38, limit: 30 },
  { title: 'Parallel market premium after the float', author: 'Dr. Naser Yenus', stage: 'Editor decision', since: 6, limit: 14 },
  { title: 'Women owned enterprises and credit access', author: 'Rahel Tola', stage: 'Editorial screening', since: 4, limit: 10 },
  { title: 'Industrial park suppliers: a first survey', author: 'Nahom Sisay', stage: 'Submitted', since: 2, limit: 7 },
  { title: 'Food prices and the urban safety net', author: 'Dr. Molla Alemayehu', stage: 'Peer review', since: 12, limit: 30 },
  { title: 'Quarterly Macroeconomic Update, Q1 2026/27', author: 'Macroeconomy team', stage: 'Published', since: 20, limit: 0 },
]
const EVENTS: { day: number; title: string; owner: string; kind: string }[] = [
  { day: 1, title: 'Macroeconomy seminar: inflation outlook', owner: 'conf', kind: 'Seminar' },
  { day: 2, title: 'Hawassa field mission departs', owner: 'driver', kind: 'Field work' },
  { day: 4, title: 'Executive Committee meeting', owner: 'ea', kind: 'Governance' },
  { day: 6, title: 'Conference venue site visit', owner: 'conf', kind: 'Conference' },
  { day: 9, title: 'Printed policy briefs delivered', owner: 'store', kind: 'Delivery' },
]

export function DirectorDesk({ projects, onBrief }: { projects: readonly Project[]; onBrief: (rows: (string | number)[][]) => void }) {
  const { state, dispatch } = useDemo()
  const me = state.persona
  const open = state.requests.filter(r => r.status !== 'Done' && r.status !== 'Rejected' && r.status !== 'Sent back')
  const mine = open.filter(r => isOpenFor(r, me))
  const byStage = Object.entries(open.reduce<Record<string, Request[]>>((a, r) => { const k = r.route[r.step]; (a[k] = a[k] || []).push(r); return a }, {})).sort((a, b) => b[1].length - a[1].length)
  const budget = projects.reduce((s, p) => s + p[4], 0), spent = projects.reduce((s, p) => s + p[5], 0)
  const rows = projects.map(p => { const t = timeElapsed(p[3]), u = p[5] / p[4]; return { p, t, u, risk: u - t > 0.1 } })
  const inPipe = PIPELINE.filter(x => x.stage !== 'Published')
  const overdue = inPipe.filter(x => x.since > x.limit)
  const events = EVENTS.filter(e => e.day <= 10)
  const activity = state.requests.filter(r => canSeeRequest(r, me)).slice().sort((a, b) => String(b.due).localeCompare(String(a.due))).slice(0, 5)
  const brief = () => onBrief([
    ['Section', 'Item', 'Detail'],
    ...mine.map(r => ['Decision due', r.title, (r.amount ? br(r.amount) + ' · ' : '') + nameOf(r.person)]),
    ...rows.filter(x => x.risk).map(x => ['Budget risk', x.p[1], `${Math.round(x.u * 100)}% spent, ${Math.round(x.t * 100)}% of time used`]),
    ...overdue.map(x => ['Publication overdue', x.title, `${x.stage}, ${x.since} days (limit ${x.limit})`]),
    ...events.map(e => ['Next 10 days', e.title, fmtDay(inDays(e.day)) + ' · ' + roleOf(e.owner)]),
    ['Note', 'Demo data', 'All figures are illustrative'],
  ])
  return <section className="ddesk" aria-label="Director's desk">
    <div className="ddhead"><div><span className="ddeyebrow">Director's desk</span><h2>This week at a glance</h2></div><div className="ddheadend"><span className="ddemo">Demo data</span><button className="button secondary" onClick={brief}><FileDown size={16} />Weekly brief</button></div></div>
    <div className="ddkpis">
      <Link to="/chats" className="ddkpi hot"><b>{mine.length}</b><span>Decisions waiting on you</span></Link>
      <Link to="/projects" className="ddkpi"><b>{projects.length}</b><span>Active projects</span></Link>
      <Link to="/research" className="ddkpi"><b>{inPipe.length}</b><span>Articles in the pipeline{overdue.length ? `, ${overdue.length} overdue` : ''}</span></Link>
      <Link to="/finance" className="ddkpi"><b>{Math.round(spent / budget * 100)}%</b><span>Project budget used, {br(spent)} of {br(budget)}</span></Link>
    </div>
    <div className="ddgrid">
      <div className="ddcard ddwide">
        <h3><Inbox size={17} />Waiting on you</h3>
        {mine.length ? <ul className="ddlist">{mine.map(r => <li key={r.id}><span className="ddmain"><Link to={'/chats/' + r.id}><b>{r.title}</b></Link><small>{nameOf(r.person)}{r.amount ? ' · ' + br(r.amount) : ''}{r.project ? ' · ' + r.project : ''}</small></span><span className="ddacts"><Link className="button secondary" to={'/chats/' + r.id}>Open</Link><button className="button primary" onClick={() => dispatch({ type: 'decision', id: r.id, decision: 'approve' })}><Check size={15} />Approve</button></span></li>)}</ul> : <p className="ddnone">Nothing is waiting on you. Every open request is with someone else.</p>}
      </div>
      <div className="ddcard">
        <h3><Activity size={17} />Approvals in motion</h3>
        <ul className="ddstages">{byStage.map(([who, rs]) => <li key={who}><span><b>{roleOf(who)}</b><small>{me === 'ed' ? rs.map(r => r.title).join(' · ') : `${rs.length} waiting · details stay with the people on the route`}</small></span><em>{rs.length}</em></li>)}</ul>
      </div>
      <div className="ddcard">
        <h3><AlertTriangle size={17} />Project budgets against time</h3>
        <ul className="ddbudget">{rows.map(({ p, t, u, risk }) => <li key={p[0]} className={risk ? 'risk' : ''}><Link to={'/projects/' + p[0]}><b>{p[1]}</b></Link><span className="ddbar" aria-label={`${Math.round(u * 100)} percent spent, ${Math.round(t * 100)} percent of time used`}><i style={{ width: Math.round(u * 100) + '%' }} /><s style={{ left: Math.round(t * 100) + '%' }} /></span><small>{br(p[5])} of {br(p[4])} · {Math.round(u * 100)}% spent, {Math.round(t * 100)}% of time used{risk ? ' · spending ahead of time' : ''}</small></li>)}</ul>
        <p className="ddfine">The line marks how much of the project period has passed. Red means spending runs more than 10 points ahead of it.</p>
      </div>
      <div className="ddcard">
        <h3><BookOpen size={17} />Publication pipeline</h3>
        <div className="ddpipe">{PIPE_STAGES.map(s => { const n = PIPELINE.filter(x => x.stage === s).length; return <span key={s} className={n ? 'on' : ''}><b>{n}</b><small>{s}</small></span> })}</div>
        {overdue.length > 0 && <ul className="ddlist slim">{overdue.map(x => <li key={x.title}><span className="ddmain"><b>{x.title}</b><small>{x.author} · {x.stage} for {x.since} days, limit {x.limit}</small></span><span className="ddlate">Overdue</span></li>)}</ul>}
      </div>
      <div className="ddcard">
        <h3><CalendarDays size={17} />Next 10 days</h3>
        <ul className="ddevents">{events.map(e => { const d = inDays(e.day); return <li key={e.title}><time><b>{d.getDate()}</b><small>{d.toLocaleDateString('en-GB', { month: 'short' })}</small></time><span><b>{e.title}</b><small>{e.kind} · {roleOf(e.owner)}</small></span></li> })}</ul>
      </div>
      <div className="ddcard ddwide">
        <h3><Activity size={17} />Recent activity</h3>
        <ul className="ddlist slim">{activity.map(r => <li key={r.id}><span className="ddmain"><Link to={'/chats/' + r.id}><b>{r.title}</b></Link><small>{r.last}</small></span><span className="ddstatus">{r.status}</span></li>)}</ul>
      </div>
    </div>
  </section>
}
