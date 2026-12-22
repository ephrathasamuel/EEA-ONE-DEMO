import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Truck, Package, Banknote, Calculator, ShieldCheck, Building2, LifeBuoy, BookOpenCheck, Printer, CalendarDays,
  Handshake, Store, Landmark, ClipboardList, Users, FlaskConical, Gauge, Check, AlertTriangle, ChevronRight, Lock,
} from 'lucide-react'
import { useDemo, people, isOpenFor, canSeeRequest } from './state/store'
import { accessLog } from './auth'

/* Role desks: the one tool each role needs most, on their own Today page. Built from the role research
   (Claude Notes, research/eea-roles-access-codex.md). Everything here is demo data kept on this device. */

const KEY = 'eea-one-roledesk-v1'
function useDesk<T>(name: string, init: T): [T, (v: T | ((p: T) => T)) => void] {
  const [v, setV] = useState<T>(() => { try { const all = JSON.parse(localStorage.getItem(KEY) || '{}'); return all[name] ?? init } catch { return init } })
  useEffect(() => { try { const all = JSON.parse(localStorage.getItem(KEY) || '{}'); all[name] = v; localStorage.setItem(KEY, JSON.stringify(all)) } catch { /* storage blocked */ } }, [name, v])
  return [v, setV]
}
const say = (m: string) => window.dispatchEvent(new CustomEvent('eea-toast', { detail: m }))
const br = (n: number) => 'Br ' + n.toLocaleString('en-US')
const nameOf = (id: string) => people.find(p => p.id === id)?.name || id

function Desk({ icon: Icon, title, sub, rule, children }: { icon: React.ElementType; title: string; sub: string; rule?: string; children: React.ReactNode }) {
  return <section className="rdesk" aria-label={title}>
    <header className="rdeskhead"><span className="rdeskicon"><Icon size={20} /></span><div><span className="eyebrow">Your desk</span><h2>{title}</h2><p>{sub}</p></div><span className="rdesktag">Demo data</span></header>
    <div className="rdeskbody">{children}</div>
    {rule && <p className="rdeskrule"><Lock size={13} />{rule}</p>}
  </section>
}
function Panel({ title, more, children, wide }: { title: string; more?: [string, string]; children: React.ReactNode; wide?: boolean }) {
  return <div className={'rpanel' + (wide ? ' wide' : '')}><div className="rpanelhead"><h3>{title}</h3>{more && <Link className="textlink" to={more[1]}>{more[0]} <ChevronRight size={14} /></Link>}</div>{children}</div>
}
function Checks({ name, items, state }: { name: string; items: string[]; state?: [string[], (v: string[]) => void] }) {
  const own = useDesk<string[]>(name, [])
  const [done, setDone] = state || own
  return <><div className="rprog"><i style={{ width: `${(done.length / items.length) * 100}%` }} /></div><ul className="rchecks">{items.map(t => { const on = done.includes(t); return <li key={t}><button type="button" className={on ? 'on' : ''} aria-pressed={on} onClick={() => setDone(on ? done.filter(x => x !== t) : [...done, t])}><span className="rbox">{on && <Check size={13} />}</span>{t}</button></li> })}</ul></>
}
const Status = ({ tone = 'sky', children }: { tone?: 'sky' | 'amber' | 'green' | 'red' | 'mute'; children: React.ReactNode }) => <span className={'rstatus ' + tone}>{children}</span>

/* ---------- Driver and Event Expediter: trip board ---------- */
function DriverDesk() {
  const { state } = useDemo()
  const fromRequests = state.requests.filter(r => r.type === 'Vehicle' && r.route.includes('driver') && canSeeRequest(r, 'driver')).map(r => ({ id: r.id, time: 'Tomorrow 07:00', what: `${r.project || 'Field'} trip`, who: nameOf(r.person), car: '3-AA 21456 · Land Cruiser', req: r.id }))
  const trips = [...fromRequests, { id: 't1', time: 'Today 09:30', what: 'Bole airport pickup', who: 'Conference keynote speaker', car: '3-AA 21456 · Land Cruiser', req: '' }, { id: 't2', time: 'Today 14:00', what: 'Forum materials to Ghion Hotel', who: 'Conference Coordinator', car: '3-AA 30871 · Hiace', req: '' }]
  const [st, setSt] = useDesk<Record<string, number>>('driver-trips', {})
  const checkState = useDesk<string[]>('driver-check', [])
  const checks = checkState[0]
  const [log, setLog] = useDesk<{ odo: string; l: string; at: string }[]>('driver-log', [])
  const [odo, setOdo] = useState(''); const [lit, setLit] = useState('')
  const ready = checks.length >= 5
  const STEPS = ['Scheduled', 'On the road', 'Completed']
  return <Desk icon={Truck} title="Trip board" sub="Today's approved trips, your vehicle check and the fuel and mileage log." rule="Trips come only from approved vehicle requests. Fuel money is asked for in chats, never handed over here.">
    <Panel title="Trips" wide>
      <ul className="rlist">{trips.map(t => { const s = st[t.id] || 0; return <li key={t.id}><span className="rtime">{t.time}</span><span className="rmain"><b>{t.what}</b><small>{t.who} · {t.car}</small></span>
        <span className="ract"><Status tone={s === 2 ? 'green' : s === 1 ? 'amber' : 'sky'}>{STEPS[s]}</Status>{s < 2 && <button type="button" className="button secondary" disabled={!ready && s === 0} title={!ready && s === 0 ? 'Finish the vehicle check first' : undefined} onClick={() => { setSt({ ...st, [t.id]: s + 1 }); say(s === 0 ? `Trip started: ${t.what}` : `Trip completed: ${t.what}`) }}>{s === 0 ? 'Start' : 'Complete'}</button>}{t.req && <Link className="textlink" to={`/chats/${t.req}`}>Request</Link>}</span></li> })}</ul>
      {!ready && <p className="rhint"><AlertTriangle size={14} />Finish the vehicle check before the first trip.</p>}
    </Panel>
    <Panel title="Vehicle check before driving"><Checks name="driver-check" state={checkState} items={['Tyres and spare', 'Fuel level', 'Lights and indicators', 'Logbook and documents', 'First aid kit']} /></Panel>
    <Panel title="Fuel and mileage log">
      <form className="rform" onSubmit={e => { e.preventDefault(); if (!odo) return; setLog([{ odo, l: lit || '0', at: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) }, ...log].slice(0, 4)); setOdo(''); setLit(''); say('Mileage recorded') }}>
        <label><span>Odometer, km</span><input inputMode="numeric" value={odo} onChange={e => setOdo(e.target.value.replace(/\D/g, ''))} placeholder="84 210" /></label>
        <label><span>Fuel, litres</span><input inputMode="decimal" value={lit} onChange={e => setLit(e.target.value.replace(/[^\d.]/g, ''))} placeholder="40" /></label>
        <button className="button primary" disabled={!odo}>Record</button>
      </form>
      {log.length > 0 && <ul className="rmini">{log.map((x, i) => <li key={i}><span>{x.at}</span><b>{Number(x.odo).toLocaleString('en-US')} km</b><span>{x.l} L</span></li>)}</ul>}
    </Panel>
  </Desk>
}

/* ---------- Store Keeper: stores counter ---------- */
function StoreDesk() {
  const POS = [{ po: 'PO-0412', item: 'Printer toner', n: 6 }, { po: 'PO-0415', item: 'Conference bags', n: 300 }]
  const [got, setGot] = useDesk<Record<string, { n: number; grn: string }>>('store-grn', {})
  const [qty, setQty] = useState<Record<string, string>>({})
  const ISSUES = [{ id: 'i1', to: 'Publications', item: 'A4 paper, 4 reams' }, { id: 'i2', to: 'Macroeconomy team', item: 'Field notebooks, 10' }]
  const [issued, setIssued] = useDesk<string[]>('store-issued', [])
  return <Desk icon={Package} title="Stores counter" sub="Receive deliveries against approved orders, issue stock and watch reorder levels." rule="You receive and issue. Approving purchases and paying suppliers stay with Finance.">
    <Panel title="Deliveries to receive" wide>
      <ul className="rlist">{POS.map(p => { const g = got[p.po]; return <li key={p.po}><span className="rtime">{p.po}</span><span className="rmain"><b>{p.item}</b><small>Ordered {p.n} · approved by the Finance Head</small></span>
        <span className="ract">{g ? <Status tone={g.n === p.n ? 'green' : 'amber'}>{g.grn} · {g.n} received{g.n !== p.n ? `, ${p.n - g.n} short` : ''}</Status> : <><input className="rqty" aria-label={`Quantity received for ${p.item}`} inputMode="numeric" value={qty[p.po] ?? String(p.n)} onChange={e => setQty({ ...qty, [p.po]: e.target.value.replace(/\D/g, '') })} /><button type="button" className="button secondary" onClick={() => { const n = Number(qty[p.po] ?? p.n); const grn = 'GRN-' + (2140 + Object.keys(got).length); setGot({ ...got, [p.po]: { n, grn } }); say(n === p.n ? `${grn} recorded` : `${grn} recorded, shortfall reported to Finance`) }}>Receive</button></>}</span></li> })}</ul>
    </Panel>
    <Panel title="Approved issues">
      <ul className="rlist compact">{ISSUES.map(i => <li key={i.id}><span className="rmain"><b>{i.item}</b><small>To {i.to}</small></span><span className="ract">{issued.includes(i.id) ? <Status tone="green">Issued</Status> : <button type="button" className="button secondary" onClick={() => { setIssued([...issued, i.id]); say(`Issued to ${i.to}`) }}>Issue</button>}</span></li>)}</ul>
    </Panel>
    <Panel title="Below reorder level" more={['Ask to buy', '/new']}>
      <ul className="rmini"><li><span>Printer toner</span><b>1 left</b><Status tone="red">Reorder at 3</Status></li><li><span>Notebooks</span><b>12 left</b><Status tone="amber">Reorder at 20</Status></li></ul>
    </Panel>
  </Desk>
}

/* ---------- Cashier: cash desk ---------- */
function CashDesk() {
  const { state } = useDemo()
  const routed = state.requests.filter(r => isOpenFor(r, 'cashier'))
  const DEMO = [{ id: 'c1', who: 'Enumerators, Hawassa survey', what: 'Per diem', amt: 6000 }, { id: 'c2', who: 'Ghion Hotel', what: 'Forum hall deposit, cheque', amt: 15000 }]
  const [paid, setPaid] = useDesk<Record<string, string>>('cash-paid', {})
  const [rc, setRc] = useState<Record<string, string>>({}); const [sig, setSig] = useState<Record<string, boolean>>({})
  const [counted, setCounted] = useDesk<string>('cash-count', '')
  const float = 50000, out = DEMO.filter(d => paid[d.id]).reduce((a, d) => a + d.amt, 0), expect = float - out
  return <Desk icon={Banknote} title="Cash desk" sub="Pay what is already approved, take a receipt and close the day with a cash count." rule="You pay approved items only. You cannot approve a request, change an amount or record it in the ledger.">
    <Panel title="Approved to pay" wide>
      <ul className="rlist">{routed.map(r => <li key={r.id}><span className="rmain"><b>{r.title}</b><small>{nameOf(r.person)} · {r.amount ? br(r.amount) : ''}</small></span><span className="ract"><Link className="button secondary" to={`/chats/${r.id}`}>Pay in chat</Link></span></li>)}
        {DEMO.map(d => <li key={d.id}><span className="rmain"><b>{d.what}</b><small>{d.who} · {br(d.amt)}</small></span><span className="ract">{paid[d.id] ? <Status tone="green">Paid · {paid[d.id]}</Status> : <>
          <input className="rqty wide" placeholder="Receipt no." aria-label={`Receipt number for ${d.what}`} value={rc[d.id] || ''} onChange={e => setRc({ ...rc, [d.id]: e.target.value })} />
          <label className="rtick"><input type="checkbox" checked={!!sig[d.id]} onChange={e => setSig({ ...sig, [d.id]: e.target.checked })} />Signed</label>
          <button type="button" className="button primary" disabled={!rc[d.id] || !sig[d.id]} onClick={() => { setPaid({ ...paid, [d.id]: rc[d.id] }); say(`${br(d.amt)} paid, receipt ${rc[d.id]}`) }}>Pay</button></>}</span></li>)}
        {!routed.length && !DEMO.length && <li className="rempty">Nothing approved to pay.</li>}</ul>
    </Panel>
    <Panel title="Cash count">
      <ul className="rmini"><li><span>Opening float</span><b>{br(float)}</b></li><li><span>Paid out today</span><b>{br(out)}</b></li><li><span>Expected in the box</span><b>{br(expect)}</b></li></ul>
      <form className="rform" onSubmit={e => e.preventDefault()}><label><span>Counted, Br</span><input inputMode="numeric" value={counted} onChange={e => setCounted(e.target.value.replace(/\D/g, ''))} placeholder={String(expect)} /></label></form>
      {counted && <p className={'rhint ' + (Number(counted) === expect ? 'ok' : '')}>{Number(counted) === expect ? <><Check size={14} />The box balances.</> : <><AlertTriangle size={14} />Difference of {br(Math.abs(Number(counted) - expect))}. The Finance Head reviews it.</>}</p>}
    </Panel>
  </Desk>
}

/* ---------- Project Accountant and Junior Accountant: coding and vouchers ---------- */
function AccountsDesk({ junior }: { junior: boolean }) {
  const ROWS = [{ id: 'v1', what: 'Field travel advance, Hawassa', amt: 18400, project: 'Macroeconomic Shock Resilience' }, { id: 'v2', what: 'Printer toner', amt: 6200, project: 'Office operations' }, { id: 'v3', what: 'Venue hire income', amt: 32000, project: 'Income generating activities' }]
  const LINES = ['Travel and per diem', 'Office supplies', 'Venue income', 'Personnel', 'Printing']
  const [code, setCode] = useDesk<Record<string, string>>('acc-code', {}); const [rcpt, setRcpt] = useDesk<Record<string, boolean>>('acc-rcpt', {}); const [done, setDone] = useDesk<string[]>(junior ? 'jr-done' : 'acc-done', [])
  return <Desk icon={Calculator} title={junior ? 'Voucher preparation' : 'Project accounts'} sub={junior ? 'Prepare vouchers with the right budget line and receipt, then send them for review.' : 'Code each transaction to its donor budget line, check the receipt and post it.'} rule={junior ? 'You prepare and send for review. Posting, approving and paying stay with others.' : 'You never post a payment you approved or paid. Reconciliation is done by someone else.'}>
    <Panel title="To code" wide>
      <ul className="rlist">{ROWS.map(r => { const ok = !!code[r.id] && !!rcpt[r.id]; const d = done.includes(r.id); return <li key={r.id}><span className="rmain"><b>{r.what}</b><small>{r.project} · {br(r.amt)}</small></span><span className="ract">
        {d ? <Status tone="green">{junior ? 'With the Project Accountant' : 'Posted'}</Status> : <>
          <select className="rsel" aria-label={`Budget line for ${r.what}`} value={code[r.id] || ''} onChange={e => setCode({ ...code, [r.id]: e.target.value })}><option value="">Budget line…</option>{LINES.map(l => <option key={l}>{l}</option>)}</select>
          <label className="rtick"><input type="checkbox" checked={!!rcpt[r.id]} onChange={e => setRcpt({ ...rcpt, [r.id]: e.target.checked })} />Receipt</label>
          <button type="button" className="button primary" disabled={!ok} onClick={() => { setDone([...done, r.id]); say(junior ? 'Sent for review' : 'Posted to the ledger') }}>{junior ? 'Send' : 'Post'}</button></>}</span></li> })}</ul>
    </Panel>
    <Panel title="Advances to settle"><ul className="rmini"><li><span>Hawassa field advance</span><b>{br(18400)}</b><Status tone="sky">Due in 5 days</Status></li><li><span>Trade study workshop</span><b>{br(9000)}</b><Status tone="red">34 days old</Status></li></ul></Panel>
    <Panel title="Donor reports"><ul className="rmini"><li><span>Shock Resilience, Q2</span><Status tone="amber">15 Jan</Status></li><li><span>Gender and Work, annual</span><Status tone="sky">28 Feb</Status></li></ul></Panel>
  </Desk>
}

/* ---------- Finance Head: control room ---------- */
function FinanceDesk() {
  const { state } = useDemo()
  const queue = state.requests.filter(r => ['finance', 'cashier'].includes(r.route[r.step]) && !['Done', 'Rejected', 'Sent back'].includes(r.status))
  const total = queue.reduce((a, r) => a + (r.amount || 0), 0)
  const selfApproved = state.requests.filter(r => r.route.slice(0, r.step).includes(r.person)).length
  return <Desk icon={ShieldCheck} title="Finance control room" sub="Separation of duties checks, the payment queue and the month end close." rule="Approving, paying, recording and reconciling stay with different people.">
    <Panel title="Control checks" wide>
      <ul className="rlist compact">
        <li><span className="rmain"><b>No requester approved their own request</b><small>Checked across {state.requests.length} requests</small></span><span className="ract"><Status tone={selfApproved ? 'red' : 'green'}>{selfApproved ? `${selfApproved} found` : 'Clear'}</Status></span></li>
        <li><span className="rmain"><b>No one approved and paid the same request</b><small>Cashier step is always a different person</small></span><span className="ract"><Status tone="green">Clear</Status></span></li>
        <li><span className="rmain"><b>Travel line at 84% of budget</b><small>Macroeconomic Shock Resilience</small></span><span className="ract"><Status tone="amber">Watch</Status></span></li>
        <li><span className="rmain"><b>One advance not settled after 30 days</b><small>Trade study workshop, {br(9000)}</small></span><span className="ract"><Status tone="red">Follow up</Status></span></li>
      </ul>
    </Panel>
    <Panel title="Payment queue" more={['Finance', '/finance']}><p className="rbig">{queue.length}<small> requests · {br(total)}</small></p></Panel>
    <Panel title="Month end close"><Checks name="fin-close" items={['Bank reconciliation', 'Payroll posted', 'Accruals booked', 'Donor coding review', 'Close signed off']} /></Panel>
  </Desk>
}

/* ---------- Director, Administration and Finance: administration and control ---------- */
function AdminDesk() {
  const { state } = useDemo()
  const mine = state.requests.filter(r => isOpenFor(r, 'fah'))
  return <Desk icon={Building2} title="Administration and control" sub="What waits on you, plus the queues you oversee across stores, vehicles and IT." rule="Day to day stock, trips and tickets stay with the Store Keeper, Driver and IT Officer.">
    <Panel title="Waiting on you" wide more={['All chats', '/chats']}>
      <ul className="rlist compact">{mine.length ? mine.map(r => <li key={r.id}><span className="rmain"><b>{r.title}</b><small>{nameOf(r.person)}{r.amount ? ' · ' + br(r.amount) : ''}</small></span><span className="ract"><Link className="button secondary" to={`/chats/${r.id}`}>Open</Link></span></li>) : <li className="rempty">Nothing waits on you.</li>}</ul>
    </Panel>
    <Panel title="Queues you oversee" more={['Operations', '/operations']}>
      <ul className="rmini"><li><span>Trips today</span><b>3</b></li><li><span>Stock below reorder</span><Status tone="amber">2</Status></li><li><span>Open IT tickets</span><b>2</b></li><li><span>Deliveries due</span><b>2</b></li></ul>
    </Panel>
    <Panel title="Finance exceptions" more={['Finance', '/finance']}><ul className="rmini"><li><span>Old advance</span><Status tone="red">34 days</Status></li><li><span>Travel line</span><Status tone="amber">84%</Status></li></ul></Panel>
  </Desk>
}

/* ---------- IT Officer: service desk ---------- */
function ITDesk() {
  const { state } = useDemo()
  const real = state.requests.filter(r => r.type === 'IT' && r.route.includes('it')).map(r => ({ id: r.id, t: r.last, who: nameOf(r.person), p: 'Normal', link: r.id }))
  const tickets = [...real, { id: 'k1', t: 'Set up a laptop for the new Gender researcher', who: 'Mimi Kassa', p: 'Normal', link: '' }, { id: 'k2', t: 'Projector in the forum hall shows no signal', who: 'Samuel Bekele', p: 'High', link: '' }]
  const [st, setSt] = useDesk<Record<string, number>>('it-tickets', {})
  const log = accessLog().filter(e => Date.now() - e.t < 864e5)
  const fails = log.filter(e => e.kind === 'fail').length, locks = log.filter(e => e.kind === 'locked').length, blocked = log.filter(e => e.kind === 'blocked').length
  const S = ['New', 'In progress', 'Resolved']
  return <Desk icon={LifeBuoy} title="IT service desk" sub="Tickets by priority, and the last day of sign in and access events." rule="You keep systems running. Opening finance, research or member content needs a ticket and is logged.">
    <Panel title="Tickets" wide>
      <ul className="rlist">{tickets.map(t => { const s = st[t.id] || 0; return <li key={t.id}><span className="rmain"><b>{t.t}</b><small>{t.who} · <Status tone={t.p === 'High' ? 'red' : 'mute'}>{t.p}</Status></small></span><span className="ract"><Status tone={s === 2 ? 'green' : s === 1 ? 'amber' : 'sky'}>{S[s]}</Status>{s < 2 && <button type="button" className="button secondary" onClick={() => { setSt({ ...st, [t.id]: s + 1 }); say(s === 0 ? 'Ticket taken' : 'Ticket resolved') }}>{s === 0 ? 'Take' : 'Resolve'}</button>}{t.link && <Link className="textlink" to={`/chats/${t.link}`}>Chat</Link>}</span></li> })}</ul>
    </Panel>
    <Panel title="Access, last 24 hours" more={['Access log', '/me']}>
      <ul className="rmini"><li><span>Wrong passwords</span><b>{fails}</b></li><li><span>Accounts locked</span><Status tone={locks ? 'red' : 'green'}>{locks}</Status></li><li><span>Blocked pages</span><Status tone={blocked ? 'amber' : 'green'}>{blocked}</Status></li></ul>
    </Panel>
    <Panel title="Devices"><ul className="rmini"><li><span>Laptops due for updates</span><Status tone="amber">2</Status></li><li><span>Last backup</span><Status tone="green">Last night 02:00</Status></li></ul></Panel>
  </Desk>
}

/* ---------- Editor in Chief: editorial queue ---------- */
function EditorDesk() {
  const MS = [{ id: 'EJE-2026-041', t: 'Inflation expectations and exchange rate pass through in Ethiopia', stage: 'Reviews in', rev: 'Reviewer A and Reviewer B have reported' }, { id: 'EJE-2026-047', t: 'Credit access and women owned enterprises', stage: 'Under review', rev: 'Reviewer A reported, Reviewer B due in 9 days' }, { id: 'EJE-2026-052', t: 'Fertiliser subsidies and smallholder yields', stage: 'New submission', rev: 'Not yet assigned' }]
  const [dec, setDec] = useDesk<Record<string, string>>('ed-dec', {})
  return <Desk icon={BookOpenCheck} title="Editorial queue" sub="Manuscripts for the Ethiopian Journal of Economics, with blinded reviews and your decisions." rule="Reviewers stay anonymous. After acceptance, production moves to the Senior Publication Officer.">
    <Panel title="Manuscripts" wide>
      <ul className="rlist">{MS.map(m => { const d = dec[m.id]; return <li key={m.id}><span className="rtime">{m.id}</span><span className="rmain"><b>{m.t}</b><small>{m.stage} · {m.rev}</small></span><span className="ract">
        {d ? <Status tone={d === 'Reject' ? 'red' : d === 'Accept' ? 'green' : 'amber'}>{d}</Status> : m.stage === 'Reviews in' ? ['Accept', 'Minor revision', 'Major revision', 'Reject'].map(x => <button key={x} type="button" className="button secondary" onClick={() => { setDec({ ...dec, [m.id]: x }); say(`${x}: decision letter drafted`) }}>{x}</button>) : m.stage === 'New submission' ? <><button type="button" className="button secondary" onClick={() => { setDec({ ...dec, [m.id]: 'Sent to review' }); say('Two blinded reviewers invited') }}>Send to review</button><button type="button" className="textlink" onClick={() => { setDec({ ...dec, [m.id]: 'Conflict, reassigned' }); say('Conflict declared, reassigned to an associate editor') }}>Declare a conflict</button></> : <Status tone="sky">Waiting on review</Status>}</span></li> })}</ul>
    </Panel>
    <Panel title="Journal pace"><ul className="rmini"><li><span>Days to first decision</span><b>41</b></li><li><span>Acceptance rate</span><b>22%</b></li></ul></Panel>
  </Desk>
}

/* ---------- Senior Publication Officer: production desk ---------- */
function ProductionDesk() {
  const STAGES = ['Copyedit', 'Proof', 'Layout', 'Ready', 'Published']
  const ITEMS = [{ id: 'p1', t: 'Quarterly Macroeconomic Update, Vol. 11 No. 2' }, { id: 'p2', t: 'Ethiopian Journal of Economics, Vol. 34 No. 1, article 3' }, { id: 'p3', t: 'Policy brief: shock resilience in household budgets' }]
  const [st, setSt] = useDesk<Record<string, number>>('pub-stage', { p1: 1, p2: 0, p3: 2 })
  return <Desk icon={Printer} title="Production desk" sub="Accepted work moving from copyedit to proof, layout and release." rule="Accepting or rejecting a manuscript stays with the Editor in Chief.">
    <Panel title="In production" wide>
      <ul className="rlist">{ITEMS.map(i => { const s = st[i.id] ?? 0; return <li key={i.id}><span className="rmain"><b>{i.t}</b><span className="rsteps">{STAGES.map((x, k) => <i key={x} className={k < s ? 'done' : k === s ? 'now' : ''}>{x}</i>)}</span></span><span className="ract">{s < 4 ? <button type="button" className="button secondary" onClick={() => { setSt({ ...st, [i.id]: s + 1 }); say(`${i.t.split(',')[0]} moved to ${STAGES[s + 1]}`) }}>Move to {STAGES[s + 1]}</button> : <Status tone="green">Published</Status>}</span></li> })}</ul>
    </Panel>
    <Panel title="Release calendar"><ul className="rmini"><li><span>Quarterly Update</span><Status tone="amber">20 Jan</Status></li><li><span>Journal issue</span><Status tone="sky">15 Mar</Status></li></ul></Panel>
  </Desk>
}

/* ---------- Conference Coordinator: conference operations ---------- */
function ConferenceDesk() {
  const { state } = useDemo()
  const plan = state.requests.find(r => r.id === 'conference' && canSeeRequest(r, 'conf'))
  const bars: [string, number, number][] = [['Speakers confirmed', 18, 24], ['Registrations', 312, 400], ['Sessions scheduled', 14, 20]]
  return <Desk icon={CalendarDays} title="Conference operations" sub="The International Conference on the Ethiopian Economy, from speakers to transport." rule="You plan and track costs. Payments are approved by Finance and paid by the Cashier.">
    <Panel title="Readiness, 6 weeks to go" wide>
      <ul className="rbars">{bars.map(([l, a, b]) => <li key={l}><span>{l}</span><b>{a} of {b}</b><i><em style={{ width: `${(a / b) * 100}%` }} /></i></li>)}<li><span>Papers received</span><b>186</b><i><em style={{ width: '100%' }} /></i></li></ul>
    </Panel>
    <Panel title="Logistics" more={plan ? ['Transport plan', `/chats/${plan.id}`] : undefined}><Checks name="conf-log" items={['Venue booked', 'Interpreters confirmed', 'Transport plan approved', 'Badges printed', 'Partner logos received']} /></Panel>
  </Desk>
}

/* ---------- Director, Partnership and Communications: commitments ---------- */
function PartnerDesk() {
  const ROWS = [{ id: 'a', p: 'Partner foundation', next: 'Mid year report', due: '15 Jan' }, { id: 'b', p: 'Debre Markos University', next: 'Joint research workshop', due: 'February' }, { id: 'c', p: 'Ministry of Planning', next: 'Forum follow up letter', due: 'This week' }]
  const [done, setDone] = useDesk<string[]>('partner-done', [])
  const PIPE: [string, number][] = [['Concept', 3], ['Submitted', 2], ['Negotiation', 1], ['Signed', 4]]
  return <Desk icon={Handshake} title="Partner commitments" sub="What EEA owes each partner next, and where new proposals stand." rule="Spending on partnerships is approved through requests, within your limit.">
    <Panel title="Next deliverables" wide>
      <ul className="rlist">{ROWS.map(r => { const d = done.includes(r.id); return <li key={r.id}><span className="rmain"><b>{r.next}</b><small>{r.p}</small></span><span className="ract"><Status tone={d ? 'green' : r.due === 'This week' ? 'amber' : 'sky'}>{d ? 'Delivered' : r.due}</Status>{!d && <button type="button" className="button secondary" onClick={() => { setDone([...done, r.id]); say('Marked as delivered') }}>Delivered</button>}</span></li> })}</ul>
    </Panel>
    <Panel title="Proposal pipeline"><ul className="rpipe">{PIPE.map(([l, n]) => <li key={l}><b>{n}</b><span>{l}</span></li>)}</ul></Panel>
  </Desk>
}

/* ---------- IGA Manager: bookings and income ---------- */
function IGADesk() {
  const STAGES = ['Quote sent', 'Confirmed', 'Delivered', 'Invoiced', 'Paid']
  const B = [{ id: 'g1', who: 'Ministry training, 40 people', when: 'Mon 09:00 · Training hall', amt: 24000 }, { id: 'g2', who: 'University workshop', when: 'Wed 14:00 · Conference hall', amt: 18000 }, { id: 'g3', who: 'NGO launch event', when: 'Fri 17:00 · Garden', amt: 30000 }]
  const [st, setSt] = useDesk<Record<string, number>>('iga-stage', { g1: 1, g2: 0, g3: 2 })
  const paid = B.filter(b => (st[b.id] ?? 0) === 4).reduce((a, b) => a + b.amt, 32000)
  return <Desk icon={Store} title="Bookings and income" sub="Venue hire and training, from quote to payment." rule="Income is recorded in the ledger by the Project Accountant, not here.">
    <Panel title="This week" wide>
      <ul className="rlist">{B.map(b => { const s = st[b.id] ?? 0; return <li key={b.id}><span className="rmain"><b>{b.who}</b><small>{b.when} · {br(b.amt)}</small></span><span className="ract"><Status tone={s === 4 ? 'green' : s >= 2 ? 'amber' : 'sky'}>{STAGES[s]}</Status>{s < 4 && <button type="button" className="button secondary" onClick={() => { setSt({ ...st, [b.id]: s + 1 }); say(`${b.who}: ${STAGES[s + 1]}`) }}>{STAGES[s + 1]}</button>}</span></li> })}</ul>
    </Panel>
    <Panel title="Income this month"><p className="rbig">{br(paid)}<small> received</small></p></Panel>
  </Desk>
}

/* ---------- Executive Committee, President, Vice President, Treasurer: board portal ---------- */
function BoardDesk({ treasurer }: { treasurer: boolean }) {
  const d = new Date(); d.setDate(d.getDate() + ((11 - d.getDay()) % 7 || 7) + 7)
  const [vote, setVote] = useDesk<Record<string, string>>('board-vote', {})
  const DEC = [{ id: 'd1', t: 'Approve the 2027 International Conference budget, Br 1.2 million' }, { id: 'd2', t: 'Adopt the revised staff travel policy' }]
  return <Desk icon={Landmark} title="Board portal" sub={`Executive Committee meeting, ${d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}, 10:00.`} rule="Board members see summaries and decisions, not individual staff requests or payments.">
    <Panel title="Meeting pack"><Checks name="board-pack" items={['Minutes of the last meeting', "Chief Executive Officer's report", 'Finance pack, second quarter', 'Conference plan 2027', 'Risk register update']} /></Panel>
    <Panel title="Decisions for your vote" wide>
      <ul className="rlist">{DEC.map(x => <li key={x.id}><span className="rmain"><b>{x.t}</b><small>Paper in the meeting pack</small></span><span className="ract">{vote[x.id] ? <Status tone={vote[x.id] === 'For' ? 'green' : vote[x.id] === 'Against' ? 'red' : 'amber'}>Your vote: {vote[x.id]}</Status> : ['For', 'Against', 'Abstain'].map(v => <button key={v} type="button" className="button secondary" onClick={() => { setVote({ ...vote, [x.id]: v }); say(`Vote recorded: ${v}`) }}>{v}</button>)}{!vote[x.id] && <button type="button" className="textlink" onClick={() => { setVote({ ...vote, [x.id]: 'Recused, conflict declared' }); say('Conflict declared, you are recused from this vote') }}>Declare a conflict</button>}</span></li>)}</ul>
    </Panel>
    {treasurer ? <Panel title="Finance pack, read only" more={['Finance', '/finance']}><ul className="rmini"><li><span>Budget used</span><b>71%</b><Status tone="sky">58% of the year gone</Status></li><li><span>Cash position</span><b>Br 2.4m</b></li><li><span>Restricted donor funds</span><b>Br 1.6m</b></li><li><span>Open audit actions</span><Status tone="amber">2</Status></li></ul></Panel>
      : <Panel title="Top risks"><ul className="rmini"><li><span>Donor concentration</span><Status tone="red">High</Status></li><li><span>Exchange rate on imports</span><Status tone="amber">Medium</Status></li><li><span>Conference venue cost</span><Status tone="amber">Medium</Status></li></ul></Panel>}
  </Desk>
}

/* ---------- Executive Assistant: executive office ---------- */
function EADesk() {
  const [reg, setReg] = useDesk<Record<string, string>>('ea-reg', {})
  const IN = [{ id: 'l1', from: 'Ministry of Planning and Development', t: 'Invitation to the budget consultation' }, { id: 'l2', from: 'Partner foundation', t: 'Grant reporting template, 2027' }]
  return <Desk icon={ClipboardList} title="Executive office" sub="The Chief Executive Officer's day, incoming letters to register and the next board pack." rule="You route and prepare. Approving spending stays with the Chief Executive Officer and Finance.">
    <Panel title="Chief Executive Officer today"><ul className="rmini"><li><span>09:00</span><b>Management meeting</b></li><li><span>11:30</span><b>Partner call</b></li><li><span>14:00</span><b>Sign outgoing letters</b></li><li><span>16:00</span><b>Board pack review</b></li></ul></Panel>
    <Panel title="Incoming letters" wide more={['Letters', '/letters']}>
      <ul className="rlist">{IN.map(l => <li key={l.id}><span className="rmain"><b>{l.t}</b><small>{l.from}</small></span><span className="ract">{reg[l.id] ? <Status tone="green">{reg[l.id]}</Status> : <button type="button" className="button secondary" onClick={() => { const n = `EEA/IN/${String(214 + Object.keys(reg).length).padStart(4, '0')}`; setReg({ ...reg, [l.id]: n }); say(`Registered as ${n}`) }}>Register</button>}</span></li>)}</ul>
    </Panel>
    <Panel title="Board pack preparation"><Checks name="ea-pack" items={['Agenda agreed with the President', "Chief Executive Officer's report", 'Finance pack from the Finance Head', 'Minutes of the last meeting', 'Pack sent to members']} /></Panel>
  </Desk>
}

/* ---------- Research leadership: team workspace ---------- */
const TEAMS: Record<string, { name: string; people: string[]; project: string }> = {
  macro: { name: 'Macroeconomy', people: ['researcher'], project: 'Macroeconomic Shock Resilience' },
  trade: { name: 'Trade and Industrial Development', people: ['researcher2'], project: 'Trade and Industry Study' },
  gender: { name: "Gender and Women's Economic Empowerment", people: ['researcher3'], project: 'Gender and Work Study' },
  welfare: { name: 'Welfare and Human Development', people: [], project: 'Household Welfare Panel' },
}
function TeamDesk({ id }: { id: string }) {
  const lead = id === 'research' || id === 'coord'
  const teams = lead ? Object.entries(TEAMS) : [[id, TEAMS[id]] as const]
  const [rev, setRev] = useDesk<Record<string, string>>('team-rev-' + id, {})
  const DRAFTS = lead ? [{ id: 'r1', t: 'Shock resilience, chapter 2', by: 'Biruk Desta' }, { id: 'r2', t: 'Trade costs brief, final draft', by: 'Tewodros Fikru' }] : [{ id: 'r1', t: `${TEAMS[id].project}, draft section 3`, by: TEAMS[id].people[0] ? nameOf(TEAMS[id].people[0]) : 'Team' }]
  return <Desk icon={id === 'coord' ? Gauge : Users} title={id === 'coord' ? 'Project delivery' : lead ? 'Research portfolio' : `${TEAMS[id].name} team`} sub={id === 'coord' ? 'Milestones, deliverables and donor reporting across research projects.' : lead ? 'Every team, its milestones and the drafts that need your sign off.' : 'Your team, its milestones and the drafts that need your review.'} rule={id === 'coord' ? 'You track delivery. Budgets are approved within each approver’s limit.' : 'Other teams’ drafts and budgets stay with their leads unless shared.'}>
    <Panel title={lead ? 'Teams' : 'Team'} wide>
      <ul className="rlist">{teams.map(([k, t]) => <li key={k}><span className="rmain"><b>{t.name}</b><small>{t.project} · {t.people.length ? t.people.map(nameOf).join(', ') : 'Lead only'}</small></span><span className="ract"><Status tone={k === 'trade' ? 'amber' : 'green'}>{k === 'trade' ? 'Milestone at risk' : 'On track'}</Status></span></li>)}</ul>
    </Panel>
    <Panel title={id === 'coord' ? 'Donor reporting' : 'Drafts to review'}>
      {id === 'coord' ? <Checks name="coord-donor" items={['Timesheets collected', 'Deliverable evidence filed', 'Budget versus actual from Finance', 'Narrative report drafted']} />
        : <ul className="rlist compact">{DRAFTS.map(d => <li key={d.id}><span className="rmain"><b>{d.t}</b><small>{d.by}</small></span><span className="ract">{rev[d.id] ? <Status tone={rev[d.id] === 'Approved' ? 'green' : 'amber'}>{rev[d.id]}</Status> : <><button type="button" className="button secondary" onClick={() => { setRev({ ...rev, [d.id]: 'Approved' }); say('Approved for editorial review') }}>Approve</button><button type="button" className="textlink" onClick={() => { setRev({ ...rev, [d.id]: 'Notes sent' }); say('Sent back with notes') }}>Send notes</button></>}</span></li>)}</ul>}
    </Panel>
    <Panel title="Milestones" more={['Projects', '/projects']}><ul className="rmini"><li><span>Field data collected</span><Status tone="green">Done</Status></li><li><span>First draft</span><Status tone="amber">2 weeks</Status></li><li><span>Policy brief</span><Status tone="sky">March</Status></li></ul></Panel>
  </Desk>
}

/* ---------- Researchers: workbench ---------- */
function WorkbenchDesk({ id }: { id: string }) {
  const team = Object.values(TEAMS).find(t => t.people.includes(id))
  const saved = (() => { try { const v = JSON.parse(localStorage.getItem('eea-one-research-v1') || '[]'); return Array.isArray(v) ? v.length : Array.isArray(v?.rows) ? v.rows.length : 0 } catch { return 0 } })()
  return <Desk icon={FlaskConical} title="Research workbench" sub={`${team?.project || 'Your project'}: your tasks, deadlines and sources.`} rule="You see your own projects and requests. Colleagues' requests and other budgets stay private.">
    <Panel title="My tasks" wide><Checks name={'wb-' + id} items={['Clean the field survey data', 'Draft section 3, literature review', 'Send figures to the team leader', 'Update this week’s timesheet']} /></Panel>
    <Panel title="Sources" more={['Research desk', '/desk']}><p className="rbig">{saved}<small> papers in your evidence table</small></p></Panel>
    <Panel title="Deadlines"><ul className="rmini"><li><span>Draft to team leader</span><Status tone="amber">Friday</Status></li><li><span>Fieldwork report</span><Status tone="sky">2 weeks</Status></li></ul></Panel>
  </Desk>
}

/* ---------- Chief Executive Officer: control tower ---------- */
function EDDesk() {
  const { state } = useDemo()
  const mine = state.requests.filter(r => isOpenFor(r, 'ed')).length
  const T: [string, string, string, 'red' | 'amber' | 'green' | 'sky'][] = [['Decisions waiting', String(mine), '/chats', mine ? 'amber' : 'green'], ['Finance exceptions', '2', '/finance', 'red'], ['Projects at risk', '1', '/projects', 'amber'], ['Letters to sign', '3', '/letters', 'sky'], ['Trips today', '3', '/operations', 'sky'], ['Member renewals', '46', '/members', 'sky']]
  return <Desk icon={Gauge} title="Control tower" sub="Exceptions across every office. Open any one to act; your oversight is logged." rule="Oversight is not a shortcut around Finance: you never approve your own requests or pay what you approve.">
    <Panel title="Across the association" wide><ul className="rtower">{T.map(([l, v, to, tone]) => <li key={l}><Link to={to}><Status tone={tone}>{v}</Status><span>{l}</span><ChevronRight size={15} /></Link></li>)}</ul></Panel>
  </Desk>
}

export function RoleDesk({ id }: { id: string }) {
  switch (id) {
    case 'driver': return <DriverDesk />
    case 'store': return <StoreDesk />
    case 'cashier': return <CashDesk />
    case 'accountant': return <AccountsDesk junior={false} />
    case 'junior': return <AccountsDesk junior />
    case 'finance': return <FinanceDesk />
    case 'fah': return <AdminDesk />
    case 'it': return <ITDesk />
    case 'editor': return <EditorDesk />
    case 'pub': return <ProductionDesk />
    case 'conf': return <ConferenceDesk />
    case 'partner': return <PartnerDesk />
    case 'iga': return <IGADesk />
    case 'pres': case 'vp': case 'ec': return <BoardDesk treasurer={false} />
    case 'treas': return <BoardDesk treasurer />
    case 'ea': return <EADesk />
    case 'research': case 'coord': case 'trade': case 'macro': case 'gender': case 'welfare': return <TeamDesk id={id} />
    case 'researcher': case 'researcher2': case 'researcher3': return <WorkbenchDesk id={id} />
    case 'ed': return <EDDesk />
    default: return null
  }
}
