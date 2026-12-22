import { useState } from 'react'
import type { ReactNode } from 'react'
import { ArrowLeft, Send } from 'lucide-react'
import { UiSelect } from './UiSelect'

export type Field = {
  key: string
  label: string
  kind: 'text' | 'number' | 'date' | 'time' | 'textarea' | 'select' | 'chips'
  options?: string[]
  placeholder?: string
  help?: string
  half?: boolean
  required?: boolean
}

export type RequestSchema = {
  title: string
  type: string
  intro: string
  route: string[]
  routeNote: string
  sections: { title: string; fields: Field[] }[]
  amountKey?: string
  projectKey?: string
  summary: (v: Record<string, string>) => string
}

const projectsList = ['Macroeconomic Shock Resilience', 'Health System Strengthening', 'Digital Public Infrastructure', 'Office operations']

export const schemas: Record<string, RequestSchema> = {
  'Ask for travel money': {
    title: 'Ask for travel money', type: 'Travel', intro: 'A travel advance for field work or a meeting outside Addis Ababa.',
    route: ['macro', 'finance', 'cashier', 'accountant'], routeNote: 'Under Br 50,000 your team leader approves first; Br 50,000 or more goes to the research director first. Then the finance head approves, the cashier pays and the project accountant settles it.',
    amountKey: 'amount', projectKey: 'project',
    sections: [
      { title: 'Trip', fields: [
        { key: 'project', label: 'Project', kind: 'select', options: projectsList, required: true },
        { key: 'destination', label: 'Destination', kind: 'text', placeholder: 'Hawassa', half: true, required: true },
        { key: 'travellers', label: 'Travellers', kind: 'number', placeholder: '2', half: true },
        { key: 'from', label: 'Leaving on', kind: 'date', half: true, required: true },
        { key: 'to', label: 'Back on', kind: 'date', half: true, required: true },
      ] },
      { title: 'Money', fields: [
        { key: 'amount', label: 'Amount needed (Br)', kind: 'number', placeholder: '18400', required: true, help: 'Per diem, transport and lodging together. A close estimate is fine.' },
        { key: 'purpose', label: 'Purpose', kind: 'textarea', placeholder: 'Household survey for the shock resilience study', required: true },
      ] },
    ],
    summary: v => `${v.destination || 'Trip'}${v.from ? ', ' + v.from : ''}${v.to ? ' to ' + v.to : ''} · ${v.purpose || ''}`,
  },
  'Buy something': {
    title: 'Buy something', type: 'Purchase', intro: 'Supplies, equipment or services the office or a project needs.',
    route: ['store', 'finance', 'cashier'], routeNote: 'The store keeper checks stock first, then the finance head approves and the cashier pays the supplier.',
    amountKey: 'cost', projectKey: 'line',
    sections: [
      { title: 'Item', fields: [
        { key: 'item', label: 'What do you need?', kind: 'text', placeholder: 'Printer toner', required: true },
        { key: 'qty', label: 'Quantity', kind: 'number', placeholder: '4', half: true, required: true },
        { key: 'cost', label: 'Estimated cost (Br)', kind: 'number', placeholder: '6200', half: true, required: true },
      ] },
      { title: 'Budget', fields: [
        { key: 'line', label: 'Charge to', kind: 'select', options: projectsList, required: true },
        { key: 'why', label: 'Why is it needed?', kind: 'textarea', placeholder: 'Printing policy briefs in house', required: true },
      ] },
    ],
    summary: v => `${v.qty || ''} ${v.item || 'item'} · ${v.why || ''}`,
  },
  'Book a car': {
    title: 'Book a car', type: 'Vehicle', intro: 'The office vehicle with a driver, for field work or official visits.',
    route: ['driver', 'fah'], routeNote: 'The driver confirms the vehicle is free, then the finance and administration head approves the trip.',
    sections: [
      { title: 'Trip', fields: [
        { key: 'destination', label: 'Destination', kind: 'text', placeholder: 'Hawassa', required: true },
        { key: 'date', label: 'Date', kind: 'date', half: true, required: true },
        { key: 'time', label: 'Pick up time', kind: 'time', half: true, required: true },
        { key: 'pax', label: 'Passengers', kind: 'number', placeholder: '3', half: true, required: true },
        { key: 'days', label: 'Days away', kind: 'number', placeholder: '2', half: true },
      ] },
      { title: 'Reason', fields: [{ key: 'purpose', label: 'Purpose of the trip', kind: 'textarea', placeholder: 'Survey visit with the field team', required: true }] },
    ],
    summary: v => `${v.destination || 'Trip'}${v.date ? ', ' + v.date : ''}${v.time ? ' at ' + v.time : ''} · ${v.pax || '?'} passengers`,
  },
  'Take leave': {
    title: 'Take leave', type: 'Leave', intro: 'Annual, sick or family leave, with a handover so work keeps moving.',
    route: ['fah'], routeNote: 'Leave goes to the finance and administration head, who keeps the leave register.',
    sections: [
      { title: 'Leave', fields: [
        { key: 'kind', label: 'Type of leave', kind: 'chips', options: ['Annual', 'Sick', 'Maternity or paternity', 'Unpaid'], required: true },
        { key: 'from', label: 'First day', kind: 'date', half: true, required: true },
        { key: 'to', label: 'Last day', kind: 'date', half: true, required: true },
      ] },
      { title: 'Handover', fields: [
        { key: 'cover', label: 'Who covers your work?', kind: 'text', placeholder: 'Demeirew Getachew', required: true },
        { key: 'note', label: 'Handover notes', kind: 'textarea', placeholder: 'Survey data cleaning continues, files are in the shared drive.' },
      ] },
    ],
    summary: v => `${v.kind || 'Leave'} leave${v.from ? ', ' + v.from : ''}${v.to ? ' to ' + v.to : ''} · cover: ${v.cover || ''}`,
  },
  'Send or register a letter': {
    title: 'Send or register a letter', type: 'Letter', intro: 'Log an incoming letter or prepare an outgoing one for signature.',
    route: ['ea', 'ed'], routeNote: 'The executive assistant registers the reference number, then the executive director signs or assigns it.',
    sections: [
      { title: 'Letter', fields: [
        { key: 'dir', label: 'Direction', kind: 'chips', options: ['Incoming', 'Outgoing'], required: true },
        { key: 'subject', label: 'Subject', kind: 'text', placeholder: 'Dialogue forum invitation', required: true },
        { key: 'org', label: 'From or to', kind: 'text', placeholder: 'Ministry of Planning and Development', half: true, required: true },
        { key: 'date', label: 'Date on the letter', kind: 'date', half: true, required: true },
      ] },
      { title: 'Content', fields: [{ key: 'summary', label: 'Short summary', kind: 'textarea', placeholder: 'Invitation to present at the policy forum on 15 January.' }] },
    ],
    summary: v => `${v.dir || 'Letter'} · ${v.subject || ''} · ${v.org || ''}`,
  },
  'Publish research': {
    title: 'Publish research', type: 'Publication', intro: 'Send a finished draft into review on its way to the public shelf.',
    route: ['macro', 'editor', 'partner'], routeNote: 'Your team leader checks it, the editor in chief reviews it, then partnership and communications publish it.',
    sections: [
      { title: 'Publication', fields: [
        { key: 'series', label: 'Series', kind: 'chips', options: ['QMU', 'State of the Economy', 'Outlook', 'Policy brief', 'Journal article'], required: true },
        { key: 'title', label: 'Title', kind: 'text', placeholder: 'Food prices and household welfare', required: true },
        { key: 'authors', label: 'Authors', kind: 'text', placeholder: 'Dr. Naser Yenus, Selamawit Abebe', half: true, required: true },
        { key: 'ready', label: 'Draft ready on', kind: 'date', half: true },
      ] },
      { title: 'Abstract', fields: [{ key: 'abstract', label: 'Abstract', kind: 'textarea', placeholder: 'Who is hit hardest when staple prices rise, and what helps.', required: true }] },
    ],
    summary: v => `${v.series || 'Draft'} · ${v.title || ''} · ${v.authors || ''}`,
  },
  'Record a sale or venue hire': {
    title: 'Record a sale or venue hire', type: 'Income', intro: 'Money coming in from the hall, training or publication sales.',
    route: ['iga', 'accountant'], routeNote: 'The IGA manager confirms it, then the project accountant records the receipt.',
    amountKey: 'amount',
    sections: [
      { title: 'Income', fields: [
        { key: 'kind', label: 'Kind of income', kind: 'chips', options: ['Venue hire', 'Training fee', 'Publication sale'], required: true },
        { key: 'client', label: 'Client', kind: 'text', placeholder: 'Partner organisation', required: true },
        { key: 'amount', label: 'Amount received (Br)', kind: 'number', placeholder: '32000', half: true, required: true },
        { key: 'date', label: 'Date received', kind: 'date', half: true, required: true },
      ] },
      { title: 'Note', fields: [{ key: 'note', label: 'Note', kind: 'textarea', placeholder: 'Training room for two days, paid by bank transfer.' }] },
    ],
    summary: v => `${v.kind || 'Income'} · ${v.client || ''}`,
  },
  'IT help': {
    title: 'IT help', type: 'IT', intro: 'Something not working? Tell the IT officer what and where.',
    route: ['it'], routeNote: 'Goes straight to the IT officer.',
    sections: [
      { title: 'Problem', fields: [
        { key: 'issue', label: 'What is it about?', kind: 'chips', options: ['Printer', 'Network', 'Laptop', 'Email', 'Other'], required: true },
        { key: 'where', label: 'Where?', kind: 'text', placeholder: 'Second floor, research office', half: true, required: true },
        { key: 'urgency', label: 'How urgent?', kind: 'select', options: ['Today', 'This week', 'When possible'], half: true, required: true },
      ] },
      { title: 'Details', fields: [{ key: 'detail', label: 'What happens?', kind: 'textarea', placeholder: 'The shared printer does not connect to Wi Fi.', required: true }] },
    ],
    summary: v => `${v.issue || 'Issue'} · ${v.where || ''} · ${v.urgency || ''}`,
  },
}

type Props = {
  schema: RequestSchema
  back: () => void
  nameOf: (id: string) => string
  roleOf: (id: string) => string
  onSubmit: (values: Record<string, string>) => void
  head: ReactNode
}

export function RequestForm({ schema, back, nameOf, roleOf, onSubmit, head }: Props) {
  const [v, setV] = useState<Record<string, string>>({})
  const [tried, setTried] = useState(false)
  const all = schema.sections.flatMap(s => s.fields)
  const missing = all.filter(f => f.required && !(v[f.key] || '').trim())
  const set = (k: string, x: string) => setV(o => ({ ...o, [k]: x }))
  const amount = schema.amountKey && v[schema.amountKey] ? 'Br ' + Number(v[schema.amountKey]).toLocaleString('en-US') : ''
  const done = all.filter(f => (v[f.key] || '').trim()).length
  const submit = () => { setTried(true); if (!missing.length) onSubmit(v) }
  return (
    <div className="page reqpage">
      <button className="backlink" onClick={back}><ArrowLeft size={16} /> All request types</button>
      {head}
      <div className="reqlayout">
        <form className="reqform" onSubmit={e => { e.preventDefault(); submit() }} noValidate>
          {schema.sections.map((s, si) => (
            <fieldset key={s.title} className="reqsection">
              <legend><i>{si + 1}</i>{s.title}</legend>
              <div className="reqfields">
                {s.fields.map(f => {
                  const bad = tried && f.required && !(v[f.key] || '').trim()
                  const id = 'f-' + f.key
                  return (
                    <div key={f.key} className={'reqfield' + (f.half ? ' half' : '') + (bad ? ' bad' : '')}>
                      <label htmlFor={id}>{f.label}{f.required && <span className="req" aria-hidden="true">*</span>}</label>
                      {f.kind === 'textarea' ? <textarea id={id} rows={4} value={v[f.key] || ''} placeholder={f.placeholder} onChange={e => set(f.key, e.target.value)} />
                        : f.kind === 'select' ? <UiSelect id={id} value={v[f.key] || ''} onChange={x => set(f.key, x)} options={f.options!} />
                        : f.kind === 'chips' ? <div className="reqchips" role="radiogroup" aria-labelledby={id}>{f.options!.map(o => <button type="button" role="radio" aria-checked={v[f.key] === o} key={o} className={'chip' + (v[f.key] === o ? ' chosen' : '')} onClick={() => set(f.key, o)}>{o}</button>)}<span id={id} hidden>{f.label}</span></div>
                        : <input id={id} type={f.kind} inputMode={f.kind === 'number' ? 'numeric' : undefined} value={v[f.key] || ''} placeholder={f.placeholder} onChange={e => set(f.key, e.target.value)} />}
                      {f.help && <small className="reqhelp">{f.help}</small>}
                      {bad && <small className="reqerr">Please fill this in.</small>}
                    </div>
                  )
                })}
              </div>
            </fieldset>
          ))}
          <div className="reqsubmit">
            {tried && missing.length > 0 && <span className="reqerr">{missing.length} {missing.length === 1 ? 'field needs' : 'fields need'} filling in.</span>}
            <button type="submit" className="button primary big">Submit request <Send size={16} /></button>
          </div>
        </form>
        <aside className="reqaside">
          <div className="card reqsummary">
            <span className="eyebrow">Your request</span>
            <h3>{schema.title}</h3>
            {amount && <strong className="reqamount">{amount}</strong>}
            <p>{done ? schema.summary(v) : 'Fill in the form and a summary appears here.'}</p>
            <div className="reqmeter"><i style={{ width: `${Math.round(done / all.length * 100)}%` }} /></div>
            <small>{done} of {all.length} fields filled</small>
          </div>
          <div className="card reqroute">
            <span className="eyebrow">Who approves it</span>
            <ol>{schema.route.map((id, i) => <li key={id}><i>{i + 1}</i><span><b>{nameOf(id)}</b><small>{roleOf(id)}</small></span></li>)}</ol>
            <p>{schema.routeNote}</p>
          </div>
        </aside>
      </div>
    </div>
  )
}
