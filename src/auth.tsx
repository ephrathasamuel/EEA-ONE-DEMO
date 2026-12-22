import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, KeyRound, Lock, LogOut, ShieldCheck, History, UserCheck, Timer, Building2 } from 'lucide-react'
import { people, useDemo } from './state/store'
import eeaLogo from './assets/eea-logo.png'

/* Demo accounts. Each person has their own username and password. Only a salted SHA 256
   fingerprint of each password is kept in the code; the demo list on the sign in page shows the
   passwords on purpose so reviewers can try every role. */
const HASH: Record<string, string> = {"pres":"b875afec7cb85bd559009169286d8d30","vp":"5535d0fa52036c314bdc805b35601553","treas":"7a49964e5a25b0ff7d75966d54f1afd7","ec":"fc125ee894560dd3edf343a1fa2fe47e","editor":"110baff1a3be26045cc8f8fdf71bb651","ed":"8a0efd63a904a5c010c3752488124f0a","ea":"83899f29be94c0c5c3655cc7737bd5b4","research":"9acaca28491240cf22eff2cf12d5fe5a","coord":"9a9e99a40908a1187e66cc2c9b4dee7b","trade":"129bf4b5d8f8542c637f636bcc4ad322","macro":"6fdffd4b662aafbe45cbb9516bf2b44f","gender":"1d34ce4462257988c04a2806b3742b60","welfare":"51f15b5520fc950f0176547b6f056d51","conf":"d7f8b28b64bf40c5974e34167d4a9ff3","partner":"de54827b5210f801b2370bec55ff547e","pub":"1c7463d54ff179d2744b741d87ee4d41","fah":"5b3a8b76560afc5e1889ae0697ef98d3","finance":"2123601a9471e27c45079af51e9e1319","accountant":"86f52b633ff3338012c7e375e6b5f51c","junior":"80decf64f28281d7709364fa33c64c58","cashier":"84527c73c2e69726b10257df57e9bd8d","iga":"6738b064e7bea1b997814f8e687445b6","it":"c884e29cdf67b18c9dd9dde509221ec5","store":"31294844cdc9cfc4975425c822202007","driver":"7fa14560c1d74f297c29ac394ef20275","researcher":"d6350a5c8f5d5ba44b24779f86ef88be","researcher2":"7055c2efa5e9d1feffda6b25904efa8d","researcher3":"0fd22f195fced2ca09559a7a3dea8ff4"}
export const demoPassword = (id: string) => id[0].toUpperCase() + id.slice(1) + '@2027'

const SESSION = 'eea-one-session-v1', LOG = 'eea-one-access-v1', TRIES = 'eea-one-tries-v1'
export const IDLE_MIN = 15, MAX_TRIES = 5, LOCK_SEC = 60
type Session = { user: string; at: number; last: number }
export type AccessEvent = { t: number; who: string; kind: 'signin' | 'fail' | 'locked' | 'signout' | 'timeout' | 'switch' | 'blocked'; detail?: string }

const read = <T,>(k: string, d: T): T => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v ?? d } catch { return d } }
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* storage full or blocked */ } }
const ping = () => window.dispatchEvent(new Event('eea-session'))

export function logAccess(e: Omit<AccessEvent, 't'>) { const l = read<AccessEvent[]>(LOG, []); l.unshift({ ...e, t: Date.now() }); write(LOG, l.slice(0, 300)); window.dispatchEvent(new Event('eea-access')) }
export const accessLog = () => read<AccessEvent[]>(LOG, [])

export function currentSession(): Session | null {
  const s = read<Session | null>(SESSION, null)
  if (!s || typeof s.user !== 'string' || !people.some(p => p.id === s.user)) return null
  if (Date.now() - s.last > IDLE_MIN * 60000) { localStorage.removeItem(SESSION); logAccess({ who: s.user, kind: 'timeout', detail: `No activity for ${IDLE_MIN} minutes` }); return null }
  return s
}
export function useSession() { const [s, set] = useState(currentSession); useEffect(() => { const f = () => set(currentSession()); window.addEventListener('eea-session', f); window.addEventListener('storage', f); return () => { window.removeEventListener('eea-session', f); window.removeEventListener('storage', f) } }, []); return s }
export function signOut(kind: 'signout' | 'timeout' = 'signout') { const s = read<Session | null>(SESSION, null); localStorage.removeItem(SESSION); if (s) logAccess({ who: s.user, kind, detail: kind === 'timeout' ? `No activity for ${IDLE_MIN} minutes` : undefined }); ping() }
export function touchSession() { const s = read<Session | null>(SESSION, null); if (s) write(SESSION, { ...s, last: Date.now() }) }
export function switchAccount(from: string, to: string) { const s = read<Session | null>(SESSION, null); if (s) write(SESSION, { ...s, user: to, last: Date.now() }); logAccess({ who: to, kind: 'switch', detail: `Demo role switch from ${nameOf(from)}` }); ping() }

async function fingerprint(user: string, pw: string) { const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`eea-one:${user}:${pw}`)); return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32) }
const nameOf = (id: string) => people.find(p => p.id === id)?.name || id

/* What each account may open. Everyone shares the research tools; office areas follow the role. */
const SHARED = ['/today', '/chats', '/new', '/search', '/ask', '/me', '/desk', '/research', '/companion']
const AREAS: Record<string, { label: string; who: string[]; owner: string }> = {
  '/finance': { label: 'Finance', owner: 'finance', who: ['ed', 'pres', 'vp', 'treas', 'fah', 'finance', 'accountant', 'junior', 'cashier', 'iga'] },
  '/projects': { label: 'Projects', owner: 'research', who: ['ed', 'pres', 'vp', 'treas', 'ec', 'research', 'coord', 'trade', 'macro', 'gender', 'welfare', 'researcher', 'researcher2', 'researcher3', 'fah', 'finance', 'accountant', 'partner', 'conf'] },
  '/insights': { label: 'Insights', owner: 'research', who: ['ed', 'pres', 'vp', 'ec', 'editor', 'research', 'coord', 'trade', 'macro', 'gender', 'welfare', 'researcher', 'researcher2', 'researcher3', 'partner', 'pub'] },
  '/events': { label: 'Events', owner: 'conf', who: ['ed', 'ea', 'pres', 'vp', 'conf', 'partner', 'pub', 'driver', 'store', 'iga'] },
  '/letters': { label: 'Letters', owner: 'ea', who: ['ed', 'ea', 'pres', 'vp', 'research', 'partner', 'fah', 'editor'] },
  '/operations': { label: 'Operations', owner: 'fah', who: ['ed', 'ea', 'fah', 'finance', 'it', 'store', 'driver'] },
  '/members': { label: 'Members', owner: 'partner', who: ['ed', 'ea', 'pres', 'vp', 'partner', 'conf', 'pub', 'it'] },
  '/overview': { label: 'Overview', owner: 'ed', who: ['ed', 'pres', 'vp', 'treas', 'ec', 'editor', 'research', 'partner', 'fah', 'finance'] },
}
const areaOf = (path: string) => Object.keys(AREAS).find(a => path === a || path.startsWith(a + '/'))
export function canOpen(user: string, path: string) { if (user === 'ed') return true; const a = areaOf(path); if (!a) return SHARED.some(s => path === s || path.startsWith(s + '/')) || path === '/'; return AREAS[a].who.includes(user) }
export const seesAccessLog = (user: string) => ['ed', 'it', 'pres'].includes(user)

const LIMIT: Record<string, number> = { pres: 1000000, vp: 500000, treas: 500000, ed: 500000, fah: 250000, finance: 150000, research: 100000, partner: 100000, trade: 25000, macro: 25000, gender: 25000, welfare: 25000, coord: 10000, iga: 10000 }
const DUTIES: Record<string, string[]> = {
  ed: ['Final approval on spending up to Br 500,000, partnerships and outgoing letters', 'Oversees every office; the only account that opens all areas', 'Reviews the access log with the IT Officer'],
  ea: ['Registers incoming and outgoing letters', 'Prepares Executive Director and Executive Committee meetings'],
  research: ['Approves research plans and budgets up to Br 100,000', 'Signs off evidence before anything is published'],
  coord: ['Tracks project milestones, fieldwork and deliverables'],
  editor: ['Leads peer review and the final decision for the Ethiopian Journal of Economics'],
  fah: ['Runs finance, stores, vehicles and IT', 'Approves spending up to Br 250,000'],
  finance: ['Checks budget lines and approves payments up to Br 150,000', 'Owns the ledger and month end close'],
  accountant: ['Records project spending against donor budgets'], junior: ['Prepares vouchers and reconciliations'], cashier: ['Pays out approved requests and records receipts'],
  it: ['Keeps accounts, devices and the network running', 'Reviews the access log and locked accounts'],
  store: ['Receives goods and issues stock'], driver: ['Runs vehicle bookings and field trips'],
  conf: ['Plans conferences, venues and logistics'], partner: ['Leads partners, communications and members', 'Approves partnership spending up to Br 100,000'], pub: ['Prepares publications for print and the web'],
  iga: ['Records venue hire and training income'],
  pres: ['Chairs the Executive Committee', 'Approves the annual plan and large commitments'], vp: ['Deputises for the President'], treas: ['Oversees finances for the Executive Committee'], ec: ['Reviews and votes on Executive Committee decisions'],
}
const TEAM = ['trade', 'macro', 'gender', 'welfare']
export function dutiesOf(id: string) { if (DUTIES[id]) return DUTIES[id]; if (TEAM.includes(id)) return ['Leads a research team and its projects', 'Approves team requests up to Br 25,000', 'First check on travel and fieldwork money']; return ['Runs research tasks and fieldwork', 'Sends requests for travel, purchases and leave'] }
export const limitOf = (id: string) => LIMIT[id] || 0

/* ---------- Sign in page ---------- */
const AREA_ORDER = ['Executive Office', 'Governance', 'Research and Policy Analysis', 'Partnership and Communications', 'Administration and Finance', 'Income Generating Activity']
export function Login() {
  const nav = useNavigate(); const loc = useLocation(); const { dispatch } = useDemo()
  const [user, setUser] = useState(''); const [pw, setPw] = useState(''); const [show, setShow] = useState(false)
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [list, setList] = useState(false); const [now, setNow] = useState(Date.now())
  const from = (loc.state as { from?: string } | null)?.from
  const lastTimeout = accessLog()[0]?.kind === 'timeout'
  const tries = read<Record<string, { n: number; until?: number }>>(TRIES, {})
  const lockLeft = (u: string) => Math.max(0, Math.ceil(((tries[u]?.until || 0) - now) / 1000))
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  useEffect(() => { if (currentSession()) nav('/today', { replace: true }) }, [nav])
  const fill = (id: string) => { setUser(id); setPw(demoPassword(id)); setErr(''); setList(false) }
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); const u = user.trim().toLowerCase(); if (!u || !pw) { setErr('Enter your username and password.'); return }
    if (lockLeft(u)) { setErr(`Too many wrong tries. This account is locked for ${lockLeft(u)} more seconds.`); return }
    setBusy(true); const ok = HASH[u] && HASH[u] === await fingerprint(u, pw); setBusy(false)
    const t = read<Record<string, { n: number; until?: number }>>(TRIES, {})
    if (!ok) {
      const n = (t[u]?.n || 0) + 1; const locked = n >= MAX_TRIES
      t[u] = locked ? { n: 0, until: Date.now() + LOCK_SEC * 1000 } : { n }; write(TRIES, t)
      if (HASH[u]) logAccess({ who: u, kind: locked ? 'locked' : 'fail', detail: locked ? `${MAX_TRIES} wrong passwords, locked for ${LOCK_SEC} seconds` : `Wrong password, try ${n} of ${MAX_TRIES}` })
      setErr(locked ? `Too many wrong tries. This account is locked for ${LOCK_SEC} seconds.` : `That username and password do not match. ${MAX_TRIES - n} ${MAX_TRIES - n === 1 ? 'try' : 'tries'} left before a short lock.`); setNow(Date.now()); return
    }
    delete t[u]; write(TRIES, t)
    write(SESSION, { user: u, at: Date.now(), last: Date.now() }); logAccess({ who: u, kind: 'signin' }); dispatch({ type: 'persona', id: u }); ping()
    nav(from && from !== '/login' && canOpen(u, from) ? from : '/today', { replace: true })
  }
  const lockedNow = lockLeft(user.trim().toLowerCase())
  return <div className="loginpage">
    <section className="loginbrand">
      <Link to="/" className="loginlogo"><img src={eeaLogo} alt="" /><span><b>EEA One</b><small>Ethiopian Economics Association</small></span></Link>
      <h1>Sign in to your office</h1>
      <p>Every person has their own account. You see your own work, your own approvals and only the areas your role is allowed to open.</p>
      <ul className="loginpoints">
        <li><UserCheck size={18} /><span><b>Individual accounts</b><small>28 people, each with their own username and password</small></span></li>
        <li><Building2 size={18} /><span><b>Departments stay independent</b><small>Finance, letters, members and operations open only for the roles that run them</small></span></li>
        <li><History size={18} /><span><b>Every sign in is recorded</b><small>Sign ins, wrong passwords, role switches and blocked pages go to the access log</small></span></li>
        <li><Lock size={18} /><span><b>Locks after {MAX_TRIES} wrong tries</b><small>The account waits {LOCK_SEC} seconds before the next try</small></span></li>
        <li><Timer size={18} /><span><b>Signs out when idle</b><small>After {IDLE_MIN} minutes without activity</small></span></li>
      </ul>
    </section>
    <section className="loginbox">
      <form onSubmit={submit} noValidate>
        <h2>Welcome back</h2>
        {lastTimeout && <p className="loginnote"><Timer size={15} />You were signed out after {IDLE_MIN} minutes without activity.</p>}
        <label className="loginfield"><span>Username</span><input autoComplete="username" value={user} onChange={e => { setUser(e.target.value); setErr('') }} placeholder="for example ed" autoCapitalize="none" spellCheck={false} /></label>
        <label className="loginfield"><span>Password</span><span className="loginpw"><input type={show ? 'text' : 'password'} autoComplete="current-password" value={pw} onChange={e => { setPw(e.target.value); setErr('') }} /><button type="button" className="iconbutton" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}>{show ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>
        {err && <p className="loginerr" role="alert">{err}</p>}
        <button className="button primary loginsubmit" disabled={busy || lockedNow > 0}>{lockedNow ? `Locked, ${lockedNow} s` : busy ? 'Checking…' : 'Sign in'}</button>
        <div className="loginkey"><KeyRound size={16} /><span><b>Executive Director test login</b><small>Username <code>ed</code> · Password <code>{demoPassword('ed')}</code></small></span><button type="button" className="button secondary" onClick={() => fill('ed')}>Fill in</button></div>
        <button type="button" className="loginlistbtn" aria-expanded={list} onClick={() => setList(!list)}>{list ? 'Hide' : 'Show'} all 28 demo accounts</button>
        {list && <div className="loginlist">{AREA_ORDER.map(a => <div key={a}><p>{a}</p>{people.filter(p => p.area === a).map(p => <button type="button" key={p.id} onClick={() => fill(p.id)}><span><b>{p.name}</b><small>{p.role}</small></span><code>{p.id}</code><code>{demoPassword(p.id)}</code></button>)}</div>)}</div>}
        <p className="loginfine"><ShieldCheck size={14} />Demo only: passwords are stored as fingerprints, never as text, and nothing leaves this device.</p>
      </form>
    </section>
  </div>
}

/* ---------- Page shown when a role opens an area it does not own ---------- */
export function NoAccess({ path, user }: { path: string; user: string }) {
  const a = areaOf(path); const area = a ? AREAS[a] : null; const owner = area ? people.find(p => p.id === area.owner) : null
  useEffect(() => { logAccess({ who: user, kind: 'blocked', detail: `Tried to open ${area?.label || path}` }) }, [path, user, area])
  return <div className="page"><section className="card noaccess"><span className="noaccessicon"><Lock size={26} /></span><h1>{area?.label || 'This page'} is not part of your role</h1><p>Each office keeps its own records. Your account, {nameOf(user)}, cannot open {area?.label || 'this page'}. The attempt was written to the access log.</p>{owner && <p>If you need something from {area!.label}, send a request or ask <b>{owner.name}</b>, {owner.role}.</p>}<div className="noaccessrow"><Link className="button primary" to="/today">Back to Today</Link><Link className="button secondary" to="/new">Send a request</Link></div></section></div>
}

/* ---------- Access card for the Me page ---------- */
const KIND: Record<AccessEvent['kind'], string> = { signin: 'Signed in', fail: 'Wrong password', locked: 'Account locked', signout: 'Signed out', timeout: 'Signed out, idle', switch: 'Role switch', blocked: 'Blocked page' }
export function AccessPanel({ user }: { user: string }) {
  const nav = useNavigate(); const [log, setLog] = useState(accessLog); const [all, setAll] = useState(false)
  useEffect(() => { const f = () => setLog(accessLog()); window.addEventListener('eea-access', f); return () => window.removeEventListener('eea-access', f) }, [])
  const open = Object.entries(AREAS).filter(([k]) => canOpen(user, k)); const closed = Object.entries(AREAS).filter(([k]) => !canOpen(user, k))
  const lim = limitOf(user); const admin = seesAccessLog(user); const rows = (admin && all ? log : log.filter(e => e.who === user)).slice(0, 12)
  return <>
    <h2 className="sectiontitle">Responsibilities and access</h2>
    <section className="card accesscard">
      <div><h3>What you do</h3><ul>{dutiesOf(user).map(d => <li key={d}>{d}</li>)}</ul><p className="accesslimit">{lim ? `Approval limit: Br ${lim.toLocaleString('en-US')}` : 'You can send requests; approvals go to your team leader or office head.'}</p></div>
      <div><h3>Areas you can open</h3><p className="accesschips">{user === 'ed' ? <span className="on">Every area</span> : <><span className="on">Today, chats, requests and research tools</span>{open.map(([k, v]) => <span className="on" key={k}>{v.label}</span>)}</>}</p>{closed.length > 0 && <><h3>Kept with other offices</h3><p className="accesschips">{closed.map(([k, v]) => <span key={k}>{v.label}</span>)}</p></>}</div>
    </section>
    <section className="card accesslog"><div className="accesshead"><h3>{admin && all ? 'Access log, every account' : 'Your sign in history'}</h3>{admin && <button className="button secondary" onClick={() => setAll(!all)}>{all ? 'Only mine' : 'Every account'}</button>}</div>
      {rows.length ? <ul>{rows.map((e, i) => <li key={e.t + '' + i} className={`k-${e.kind}`}><b>{KIND[e.kind]}</b><span>{all ? nameOf(e.who) + ' · ' : ''}{e.detail || ''}</span><time>{new Date(e.t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</time></li>)}</ul> : <p className="muted">Nothing recorded yet.</p>}
      <button className="button secondary signoutbtn" onClick={() => { signOut(); nav('/login') }}><LogOut size={16} />Sign out</button>
    </section>
  </>
}

/* Signs out after IDLE_MIN minutes without activity. */
export function useIdleSignOut() {
  const nav = useNavigate()
  useEffect(() => {
    let last = 0; const act = () => { const n = Date.now(); if (n - last > 10000) { last = n; touchSession() } }
    const ev = ['pointerdown', 'keydown', 'scroll', 'touchstart', 'mousemove']; ev.forEach(e => window.addEventListener(e, act, { passive: true })); act()
    const t = setInterval(() => { if (!currentSession()) { ping(); nav('/login') } }, 20000)
    return () => { ev.forEach(e => window.removeEventListener(e, act)); clearInterval(t) }
  }, [nav])
}
