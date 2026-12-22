import { useEffect, useState, useSyncExternalStore } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, KeyRound, Lock, LogOut, ShieldCheck, History, UserCheck, Timer, Building2, Check } from 'lucide-react'
import { people, useDemo, STAND_IN } from './state/store'
import { EmblemMark } from './Logo'

/* Demo accounts. Each person has their own username and password. Only a salted SHA 256
   fingerprint of each password is kept in the code; the demo list on the sign in page shows the
   passwords on purpose so reviewers can try every role. */
const ACCOUNTS: Record<string, { user: string; pw: string; hash: string }> = {"pres":{"user":"tassew.w","pw":"Abay#4265","hash":"9d28bee7be96cf08671cb7b93d84f525"},"vp":{"user":"addis.k","pw":"Tana#2185","hash":"5da94a317a7ce54669026c288ff00cae"},"treas":{"user":"martha.k","pw":"Lalibela#9631","hash":"b599683ff5602bda2f37afbe312ca11e"},"ec":{"user":"sindu.a","pw":"Axum#4238","hash":"f7a04229c1b902cd9770780bc0644aeb"},"editor":{"user":"worku.g","pw":"Gondar#1314","hash":"bafa8cfcf8152965198c0ffc8417c928"},"ed":{"user":"mengistu.k","pw":"Harar#9402","hash":"fc69377ae0289c5d78a36a6ac1bdc361"},"ea":{"user":"menberework.z","pw":"Simien#7400","hash":"3579bf26646c9124780762565bca0ce9"},"research":{"user":"mulugeta.a","pw":"Danakil#7702","hash":"2ca2ea6731809e4f672e90ecb0c20708"},"coord":{"user":"demeirew.g","pw":"Awash#1870","hash":"bd6ceb6ec729e0eb560c867634b98f9f"},"trade":{"user":"mezid.n","pw":"Bale#9610","hash":"65ec2274e8e7c7554775fb7d6ce7dc9f"},"macro":{"user":"naser.y","pw":"Omo#3844","hash":"3bd6a88ba631f583c8c4bc65bbf5daf5"},"gender":{"user":"zenebech.a","pw":"Sof#3208","hash":"7b75114640727c048080085cab68ef9f"},"welfare":{"user":"molla.a","pw":"Omar#1734","hash":"ea6b842b057ae868d6aeb3a80df5c3cc"},"conf":{"user":"dawit.t","pw":"Entoto#6112","hash":"54426a819d83d0ae679ce81f3a5f8728"},"partner":{"user":"abule.m","pw":"Wenchi#3456","hash":"940c0c102f9fcfa71fe087024cc1fff7"},"pub":{"user":"rahel.y","pw":"Langano#3426","hash":"259649517744e1b1ea97ee6b7dd906ba"},"fah":{"user":"wondafrash.a","pw":"Ziway#5479","hash":"e84643fd10d22f714c3f846477578ccb"},"finance":{"user":"tariku.t","pw":"Gheralta#2047","hash":"a067d37208817f9be09a0a047b89613d"},"accountant":{"user":"sisay.t","pw":"Debre#1153","hash":"4deb51133ab0623cbdd4af1e873ef780"},"junior":{"user":"dagnachew","pw":"Sodere#6587","hash":"e90279cb8bc248000e103b59e49d1ef2"},"cashier":{"user":"mulu.g","pw":"Yeha#2061","hash":"1c0f71eb53084b7058cc739dc766db9c"},"iga":{"user":"tamrat.a","pw":"Konso#2557","hash":"c1046e9018aff1f56079281549ac48f6"},"it":{"user":"eyob.w","pw":"Dorze#5735","hash":"6babc00af336615076a598acff87a65a"},"store":{"user":"kebede.w","pw":"Tiya#5740","hash":"e92c2d48e819a5262beae257fae82e66"},"driver":{"user":"begashaw.g","pw":"Melka#3620","hash":"edf21687d5a912b33b10f9e545defabe"},"researcher":{"user":"selamawit.a","pw":"Sheger#2975","hash":"649fbe34a0a39891cf0002599dbc74ba"},"researcher2":{"user":"nahom.s","pw":"Adwa#7711","hash":"de38fa661fd797a3dae6f504cbafb9c3"},"researcher3":{"user":"rahel.t","pw":"Jinka#5903","hash":"b518a9a5acb120368acb551de2ab415f"}}
export const demoPassword = (id: string) => ACCOUNTS[id]?.pw || ''
export const usernameOf = (id: string) => ACCOUNTS[id]?.user || id
const idOfUser = (u: string) => Object.keys(ACCOUNTS).find(k => ACCOUNTS[k].user === u)

const SESSION = 'eea-one-session-v1', LOG = 'eea-one-access-v1', TRIES = 'eea-one-tries-v1'
export const IDLE_MIN = 15, MAX_TRIES = 5, LOCK_SEC = 60
type Session = { user: string; at: number; last: number; presenter?: string }
export type AccessEvent = { t: number; who: string; kind: 'signin' | 'fail' | 'locked' | 'signout' | 'timeout' | 'switch' | 'blocked' | 'rule'; detail?: string }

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
/* Presenter mode: only the Executive Director's own sign in may switch roles for a demo. The session keeps
   who is presenting, so any other account can never become someone else. */
const PRESENTERS = ['ed']
export function canPresent() { const s = read<Session | null>(SESSION, null); return !!s && PRESENTERS.includes(s.presenter || s.user) }
export function presenterOf() { const s = read<Session | null>(SESSION, null); return s?.presenter && s.presenter !== s.user ? s.presenter : null }
export function switchAccount(from: string, to: string) {
  const s = read<Session | null>(SESSION, null)
  if (!s || !canPresent() || !people.some(p => p.id === to)) { logAccess({ who: s?.user || from, kind: 'blocked', detail: `Role switch to ${nameOf(to)} refused` }); return false }
  const presenter = s.presenter || s.user
  write(SESSION, { ...s, user: to, presenter, last: Date.now() })
  logAccess({ who: to, kind: 'switch', detail: to === presenter ? `${nameOf(presenter)} returned to their own account` : `Presented by ${nameOf(presenter)}, from ${nameOf(from)}` }); ping(); return true
}

async function fingerprint(user: string, pw: string) { const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`eea-one:${user}:${pw}`)); return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32) }
const nameOf = (id: string) => people.find(p => p.id === id)?.name || id

/* What each account may open, following the role research (research/eea-roles-access-codex.md in the notes):
   everyone gets their own Today, chats, requests, search and the public Research Companion; every other area
   opens only for the roles whose work needs it. Inside chats and search, records are limited further by canSeeRequest. */
const SHARED = ['/today', '/chats', '/new', '/search', '/me', '/companion']
const RESEARCH = ['research', 'coord', 'trade', 'macro', 'gender', 'welfare', 'researcher', 'researcher2', 'researcher3']
const GOV = ['pres', 'vp', 'treas', 'ec']
export const AREA_DOES: Record<string, string> = {
  '/desk': 'Search open research sources and build an evidence table',
  '/ask': 'Ask questions answered from EEA publications, with sources',
  '/research': 'Read, review and track EEA publications and their reach',
  '/projects': 'See project budgets, milestones and linked requests',
  '/insights': 'View economic indicators and readership trends',
  '/finance': 'See budgets, spending and the payment queue; pay only on your own step',
  '/events': 'Plan events, the conference and venue bookings',
  '/letters': 'Register, route and track incoming and outgoing letters',
  '/operations': 'Handle vehicles, stock and IT help',
  '/members': 'View the member register and renewals',
  '/overview': 'See approvals, budgets and the publication pipeline across EEA',
  '/access': 'Decide who sees each area',
}
const AREAS: Record<string, { label: string; who: string[]; owner: string }> = {
  '/desk': { label: 'Research desk', owner: 'research', who: ['ed', ...RESEARCH] },
  '/ask': { label: 'Research assistant', owner: 'research', who: ['ed', ...RESEARCH] },
  '/research': { label: 'Publications', owner: 'editor', who: ['ed', 'editor', 'pub', ...RESEARCH] },
  '/projects': { label: 'Projects', owner: 'research', who: ['ed', ...GOV, ...RESEARCH, 'fah', 'finance', 'accountant', 'junior', 'partner', 'conf'] },
  '/insights': { label: 'Insights', owner: 'research', who: ['ed', ...GOV, 'editor', ...RESEARCH, 'partner', 'pub', 'conf'] },
  '/finance': { label: 'Finance', owner: 'finance', who: ['ed', ...GOV, 'fah', 'finance', 'accountant', 'junior', 'cashier', 'iga'] },
  '/events': { label: 'Events', owner: 'conf', who: ['ed', 'ea', 'pres', 'vp', 'ec', 'conf', 'partner', 'pub', 'coord', 'fah', 'driver', 'iga'] },
  '/letters': { label: 'Letters', owner: 'ea', who: ['ed', 'ea', 'pres', 'vp', 'editor', 'partner', 'pub', 'conf', 'fah'] },
  '/operations': { label: 'Operations', owner: 'fah', who: ['ed', 'ea', 'fah', 'finance', 'it', 'store', 'driver', 'conf', 'iga'] },
  '/members': { label: 'Members', owner: 'partner', who: ['ed', 'ea', 'pres', 'vp', 'ec', 'partner', 'conf', 'it'] },
  '/overview': { label: 'Overview', owner: 'ed', who: ['ed', ...GOV, 'editor'] },
  '/access': { label: 'Access control', owner: 'ed', who: ['ed'] },
}
/* The two areas each role reaches for most, used for the phone dock. */
const HOME: Record<string, string[]> = { ed: ['/overview', '/finance'], pres: ['/overview', '/projects'], vp: ['/overview', '/projects'], ec: ['/overview', '/projects'], treas: ['/overview', '/finance'], editor: ['/research', '/insights'], ea: ['/letters', '/events'], research: ['/projects', '/desk'], coord: ['/projects', '/events'], trade: ['/projects', '/desk'], macro: ['/projects', '/desk'], gender: ['/projects', '/desk'], welfare: ['/projects', '/desk'], researcher: ['/desk', '/research'], researcher2: ['/desk', '/research'], researcher3: ['/desk', '/research'], conf: ['/events', '/members'], partner: ['/projects', '/events'], pub: ['/research', '/insights'], fah: ['/operations', '/finance'], finance: ['/finance', '/projects'], accountant: ['/finance', '/projects'], junior: ['/finance', '/projects'], cashier: ['/finance', '/search'], iga: ['/events', '/finance'], it: ['/operations', '/members'], store: ['/operations', '/search'], driver: ['/operations', '/events'] }
export const homeAreas = (id: string) => (HOME[id] || ['/search', '/companion']).filter(p => canOpen(id, p))
const areaOf = (path: string) => Object.keys(AREAS).find(a => path === a || path.startsWith(a + '/'))
/* ---------- Access rules: the CEO can give or take an area per person; everything else follows AREAS ---------- */
type Rules = Record<string, { add: string[]; remove: string[] }>
const RULES = 'eea-one-access-rules-v1'
let rulesCache: Rules = read<Rules>(RULES, {})
let rulesVer = 0
const rulesBus = new EventTarget()
function saveRules(r: Rules) { rulesCache = r; write(RULES, r); rulesVer++; rulesBus.dispatchEvent(new Event('change')) }
if (typeof window !== 'undefined') window.addEventListener('storage', e => { if (e.key === RULES) { rulesCache = read<Rules>(RULES, {}); rulesVer++; rulesBus.dispatchEvent(new Event('change')) } })
export const useAccessRules = () => useSyncExternalStore(f => { rulesBus.addEventListener('change', f); return () => rulesBus.removeEventListener('change', f) }, () => rulesVer)
export const EDITABLE_AREAS = () => Object.entries(AREAS).filter(([k]) => k !== '/access').map(([k, v]) => ({ path: k, label: v.label, standard: v.who }))
export const isStandard = (user: string, path: string) => AREAS[path]?.who.includes(user) ?? false
export const changedFor = (user: string) => Object.entries(rulesCache).filter(([, r]) => r.add.includes(user) || r.remove.includes(user)).map(([k]) => k)
export function setAccess(by: string, user: string, path: string, on: boolean) {
  if (by !== 'ed' || user === 'ed' || !AREAS[path] || path === '/access') return
  const r: Rules = JSON.parse(JSON.stringify(rulesCache)); const x = r[path] || { add: [], remove: [] }
  x.add = x.add.filter(u => u !== user); x.remove = x.remove.filter(u => u !== user)
  const std = AREAS[path].who.includes(user)
  if (on && !std) x.add.push(user); if (!on && std) x.remove.push(user)
  r[path] = x; saveRules(r)
  logAccess({ who: by, kind: 'rule', detail: `${on ? 'Gave' : 'Removed'} ${AREAS[path].label} ${on ? 'to' : 'from'} ${nameOf(user)}` })
}
export function resetAccess(by: string, user?: string) {
  if (by !== 'ed') return
  if (!user) { saveRules({}); logAccess({ who: by, kind: 'rule', detail: 'Reset every area to the standard roles' }); return }
  const r: Rules = JSON.parse(JSON.stringify(rulesCache)); for (const k in r) { r[k].add = r[k].add.filter(u => u !== user); r[k].remove = r[k].remove.filter(u => u !== user) }
  saveRules(r); logAccess({ who: by, kind: 'rule', detail: `Reset ${nameOf(user)} to the standard areas` })
}
export function canOpen(user: string, path: string) {
  if (user === 'ed') return true
  const a = areaOf(path); if (!a) return SHARED.some(s => path === s || path.startsWith(s + '/')) || path === '/'
  const r = rulesCache[a]; if (r?.remove.includes(user)) return false; if (r?.add.includes(user)) return true
  return AREAS[a].who.includes(user)
}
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
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [list, setList] = useState(true); const [now, setNow] = useState(Date.now())
  const from = (loc.state as { from?: string } | null)?.from
  const lastTimeout = accessLog()[0]?.kind === 'timeout'
  const tries = read<Record<string, { n: number; until?: number }>>(TRIES, {})
  const lockLeft = (u: string) => Math.max(0, Math.ceil(((tries[u]?.until || 0) - now) / 1000))
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  useEffect(() => { if (currentSession()) nav('/today', { replace: true }) }, [nav])
  const fill = (id: string) => { setUser(usernameOf(id)); setPw(demoPassword(id)); setErr(''); setList(false) }
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); const u = user.trim().toLowerCase(); if (!u || !pw) { setErr('Enter your username and password.'); return }
    if (lockLeft(u)) { setErr(`Too many wrong tries. This account is locked for ${lockLeft(u)} more seconds.`); return }
    const id = idOfUser(u); setBusy(true); const ok = !!id && ACCOUNTS[id].hash === await fingerprint(u, pw); setBusy(false)
    const t = read<Record<string, { n: number; until?: number }>>(TRIES, {})
    if (!ok) {
      const n = (t[u]?.n || 0) + 1; const locked = n >= MAX_TRIES
      t[u] = locked ? { n: 0, until: Date.now() + LOCK_SEC * 1000 } : { n }; write(TRIES, t)
      if (id) logAccess({ who: id, kind: locked ? 'locked' : 'fail', detail: locked ? `${MAX_TRIES} wrong passwords, locked for ${LOCK_SEC} seconds` : `Wrong password, try ${n} of ${MAX_TRIES}` })
      setErr(locked ? `Too many wrong tries. This account is locked for ${LOCK_SEC} seconds.` : `That username and password do not match. ${MAX_TRIES - n} ${MAX_TRIES - n === 1 ? 'try' : 'tries'} left before a short lock.`); setNow(Date.now()); return
    }
    delete t[u]; write(TRIES, t)
    write(SESSION, { user: id!, at: Date.now(), last: Date.now() }); logAccess({ who: id!, kind: 'signin' }); dispatch({ type: 'persona', id: id! }); ping()
    nav(from && from !== '/login' && canOpen(id!, from) ? from : '/today', { replace: true })
  }
  const lockedNow = lockLeft(user.trim().toLowerCase())
  return <div className="loginpage">
    <section className="loginbrand">
      <Link to="/" className="loginlogo"><EmblemMark /><span><b>EEA One</b><small>Ethiopian Economics Association</small></span></Link>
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
        <label className="loginfield"><span>Username</span><input autoComplete="username" value={user} onChange={e => { setUser(e.target.value); setErr('') }} placeholder="for example abebe.w" autoCapitalize="none" spellCheck={false} /></label>
        <label className="loginfield"><span>Password</span><span className="loginpw"><input type={show ? 'text' : 'password'} autoComplete="current-password" value={pw} onChange={e => { setPw(e.target.value); setErr('') }} /><button type="button" className="iconbutton" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}>{show ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>
        {err && <p className="loginerr" role="alert">{err}</p>}
        <button className="button primary loginsubmit" disabled={busy || lockedNow > 0}>{lockedNow ? `Locked, ${lockedNow} s` : busy ? 'Checking…' : 'Sign in'}</button>
        <div className="loginkey"><KeyRound size={16} /><span><b>Executive Director test login</b><small>Username <code>{usernameOf('ed')}</code> · Password <code>{demoPassword('ed')}</code></small></span><button type="button" className="button secondary" onClick={() => fill('ed')}>Fill in</button></div>
        <button type="button" className="loginlistbtn" aria-expanded={list} onClick={() => setList(!list)}>{list ? 'Hide the demo logins' : 'Show demo logins for every role, by department'}</button>
        {list && <div className="loginlist"><div className="loginlisthead"><b>Demo logins by department</b><small>Names and titles as listed on EEA's team page (eea-et.org). Passwords are for this demo only. Tap a person to fill in their login.</small></div>{AREA_ORDER.map(a => <div key={a}><p>{a}</p>{people.filter(p => p.area === a).map(p => <button type="button" key={p.id} onClick={() => fill(p.id)}><span><b>{p.name}</b><small>{p.role}</small>{STAND_IN[p.id] && <em className="loginstand">{STAND_IN[p.id]}</em>}</span><code>{usernameOf(p.id)}</code><code>{demoPassword(p.id)}</code></button>)}</div>)}</div>}
        <details className="loginreal"><summary>What is real in this demo</summary><ul>
          <li><b>Simulated:</b> people, requests, budgets and projects are demo data. Accounts, sessions and the access log are kept on this device only.</li>
          <li><b>Live:</b> the Research desk searches OpenAlex, Crossref, DOAJ and Europe PMC on the open web.</li>
          <li><b>For the real system:</b> accounts on EEA's own server with Argon2 password hashing, single sign on, HTTPS, a shared database with backups, and the access log kept on the server where no one can edit it.</li>
        </ul></details>
        <p className="loginfine"><ShieldCheck size={14} />Demo only: passwords are stored as fingerprints, never as text, and nothing leaves this device.</p>
      </form>
    </section>
  </div>
}

/* ---------- Page shown when a role opens an area it does not own ---------- */
export function NoAccess({ path, user }: { path: string; user: string }) {
  /* No use, no see: an area outside the role simply does not exist for it. The attempt is still logged. */
  const a = areaOf(path); const area = a ? AREAS[a] : null
  useEffect(() => { logAccess({ who: user, kind: 'blocked', detail: `Tried to open ${area?.label || path}` }) }, [path, user, area])
  return <Navigate to="/today" replace />
}

/* ---------- Access card for the Me page ---------- */
const KIND: Record<AccessEvent['kind'], string> = { signin: 'Signed in', fail: 'Wrong password', locked: 'Account locked', signout: 'Signed out', timeout: 'Signed out, idle', switch: 'Role switch', blocked: 'Blocked page', rule: 'Access changed' }
export function AccessPanel({ user }: { user: string }) {
  const nav = useNavigate(); const [log, setLog] = useState(accessLog); const [all, setAll] = useState(false)
  useEffect(() => { const f = () => setLog(accessLog()); window.addEventListener('eea-access', f); return () => window.removeEventListener('eea-access', f) }, [])
  const open = Object.entries(AREAS).filter(([k]) => canOpen(user, k))
  const lim = limitOf(user); const admin = seesAccessLog(user); const rows = (admin && all ? log : log.filter(e => e.who === user)).slice(0, 12)
  return <>
    <div className="sectiontitle"><h2>Responsibilities and access</h2></div>
    <section className="card accesscard">
      <div className="accesstop">
        <span className="accessrole"><ShieldCheck size={20} /><span><small>Your role</small><b>{people.find(p => p.id === user)?.role}</b></span></span>
        <span className="accessstat"><small>Approval limit</small><b>{lim ? `Br ${lim.toLocaleString('en-US')}` : 'None'}</b><em>{lim ? 'per request' : 'Approvals go to your team leader or office head'}</em></span>
        <span className="accessstat"><small>Your areas</small><b>{open.length + 1}</b><em>{user === 'ed' ? 'Oversight across every office' : 'The areas your work needs'}</em></span>
      </div>
      <div className="accessbody">
        <div><h3>What you do</h3><ul className="accessduties">{dutiesOf(user).map(d => <li key={d}><Check size={16} /><span>{d}</span></li>)}</ul></div>
        <div><h3>Areas</h3><ul className="accessareas">
          <li className="on"><Check size={15} /><span><b>Today, chats, requests and search</b><small>Your daily work</small></span></li>
          {open.map(([k, v]) => <li key={k} className="on"><Check size={15} /><span><b>{v.label}</b><small>{AREA_DOES[k]}{v.owner === user ? ' · You run this area' : ''}</small></span></li>)}
        </ul></div>
      </div>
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
