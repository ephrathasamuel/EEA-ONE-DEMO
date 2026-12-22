import { useMemo, useState } from 'react'
import { ShieldCheck, RotateCcw, Check, Search } from 'lucide-react'
import { people, useDemo } from './state/store'
import { AREA_DOES, EDITABLE_AREAS, canOpen, isStandard, changedFor, setAccess, resetAccess, useAccessRules } from './auth'

/* The CEO decides who sees which area. Approvals and payments still follow each request's route,
   so opening an area never lets someone approve or pay outside their step. */
export function AccessControl() {
  useAccessRules()
  const { state } = useDemo(); const me = state.persona
  const staff = people.filter(p => p.id !== 'ed')
  const [sel, setSel] = useState(staff[0].id); const [q, setQ] = useState('')
  const units = useMemo(() => { const m = new Map<string, typeof staff>(); staff.filter(p => !q || (p.name + ' ' + p.role).toLowerCase().includes(q.toLowerCase())).forEach(p => m.set(p.area, [...(m.get(p.area) || []), p])); return [...m] }, [q, staff])
  const person = people.find(p => p.id === sel)!
  const areas = EDITABLE_AREAS(); const changed = changedFor(sel)
  const say = (m: string) => window.dispatchEvent(new CustomEvent('eea-toast', { detail: m }))
  return <div className="page accesspage">
    <div className="pagehead"><div><span className="eyebrow">Executive Director only</span><h1>Access control</h1><p>Choose who sees which area. Changes apply at once and are written to the access log. Approvals and payments still follow each request's route, so opening an area never lets anyone approve or pay outside their step.</p></div></div>
    <div className="acgrid">
      <aside className="acpeople card">
        <label className="acsearch"><Search size={15} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Find a person or title" aria-label="Find a person or title" /></label>
        <label className="acselect"><span>Person</span><select value={sel} onChange={e => setSel(e.target.value)}>{staff.map(p => <option key={p.id} value={p.id}>{p.name}, {p.role}</option>)}</select></label>
        <div className="aclist">{units.map(([u, ps]) => <div key={u}><h3>{u}</h3>{ps.map(p => { const n = changedFor(p.id).length; return <button type="button" key={p.id} className={p.id === sel ? 'on' : ''} aria-pressed={p.id === sel} onClick={() => setSel(p.id)}><b>{p.name}</b><small>{p.role}</small>{n > 0 && <em>{n} changed</em>}</button> })}</div>)}</div>
      </aside>
      <section className="acareas card" aria-label={`Areas for ${person.name}`}>
        <div className="achead"><span className="rdeskicon"><ShieldCheck size={20} /></span><div><h2>{person.name}</h2><p>{person.role} · {person.area}</p></div>
          {changed.length > 0 && <button type="button" className="button secondary" onClick={() => { resetAccess(me, sel); say(`${person.name} is back to the standard areas`) }}><RotateCcw size={14} />Reset</button>}</div>
        <p className="acfixed"><Check size={14} />Today, chats, requests, search and the Research Companion are open to everyone.</p>
        <ul className="acrows">{areas.map(a => { const on = canOpen(sel, a.path); const std = isStandard(sel, a.path); const diff = on !== std; return <li key={a.path} className={diff ? 'diff' : ''}>
          <span><b>{a.label}</b><i className="acdoes">{AREA_DOES[a.path]}</i><small>{diff ? (on ? 'Given by you' : 'Removed by you') : std ? 'Standard for this role' : 'Not part of this role'}</small></span>
          <button type="button" role="switch" aria-checked={on} aria-label={`${a.label} for ${person.name}`} className={'acswitch' + (on ? ' on' : '')} onClick={() => { setAccess(me, sel, a.path, !on); say(`${a.label} ${!on ? 'opened for' : 'closed for'} ${person.name}`) }}><i /></button>
        </li> })}</ul>
        <div className="acfoot"><small>Changed areas show in gold. Only the Executive Director sees this page.</small><button type="button" className="textlink" onClick={() => { resetAccess(me); say('Every area is back to the standard roles') }}>Reset everyone</button></div>
      </section>
    </div>
  </div>
}
