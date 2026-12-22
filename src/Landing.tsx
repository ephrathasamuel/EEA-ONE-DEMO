import { useEffect, useState } from 'react'

/* Sections reveal once as they scroll into view. Content stays visible without JavaScript or with
   reduced motion: the hidden starting state only applies after html gets the reveal-ready class. */
const REVEAL = '.lshelftitle,.lherovisual>.gzim,.lherovisual>.lfloat,.lstats>*,.lfeature,.lhead,.lreel,.peoplestrip>figure,.lcta>*,.sig,.lroute'
function useScrollReveal() {
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return
    const root = document.documentElement; root.classList.add('reveal-ready')
    const els = [...document.querySelectorAll<HTMLElement>(REVEAL)]
    els.forEach(el => { const sib = el.parentElement ? [...el.parentElement.children].filter(c => c.matches(REVEAL)) : []; el.style.setProperty('--ri', String(Math.max(0, sib.indexOf(el)) % 4)); el.classList.add('rv') })
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.12 })
    els.forEach(el => io.observe(el))
    return () => { io.disconnect(); root.classList.remove('reveal-ready'); els.forEach(el => el.classList.remove('rv', 'in')) }
  }, [])
}
import { Link } from 'react-router-dom'
import { HighlandRidge } from './Signature'
import { ArrowRight, ArrowUp, ExternalLink, BookOpen, Menu, X, CalendarDays, Check, Languages, MessageCircle, ShieldCheck, Wallet } from 'lucide-react'
import { EmblemMark } from './Logo'
import coverOutlook from './assets/cover-outlook.jpg'
import coverQmu from './assets/cover-qmu.jpg'
import photoPartnership from './assets/photo-partnership.jpg'
import photoSigning from './assets/photo-signing.jpg'
import photoForum from './assets/photo-forum.jpg'
import photoTraining from './assets/photo-training.jpg'
import { GeezImprint } from './GeezImprint'
import requestRoute from './assets/request-route.svg'
import { BackdropMotion } from './Motion'
import { ThemeToggle } from './App'

const features: [typeof Wallet, string, string][] = [
  [MessageCircle, 'Requests that move', 'Every request is a chat with its route, budget and decision in one place. Approve or send back in one tap.'],
  [Wallet, 'Money you can trace', 'Each month opens to show what moved, who moved it and why, with CSV and PDF downloads for the board.'],
  [BookOpen, 'Publications pipeline', 'From first draft to the public shelf: QMU, State of the Ethiopian Economy, briefs and the journal.'],
  [CalendarDays, 'Events and conference', 'The International Conference, public lectures and the General Assembly, with a shared checklist.'],
  [ShieldCheck, 'Members and dues', 'Full, associate, student, institutional and honorary members, renewals and payments in one register.'],
  [Languages, 'English and Amharic', 'Switch language and calendar at any time. Ethiopian dates sit next to Gregorian ones.'],
]

const route = ['Submitted', 'Team leader', 'Finance', 'Paid']

export function Landing() {
  useScrollReveal()
  const [menu, setMenu] = useState(false)
  useEffect(() => { if (!menu) return; const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenu(false) }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [menu])
  const jump = (id: string) => { setMenu(false); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }
  return (
    <div className="landing">
      <BackdropMotion />
      <header className={'lnav' + (menu ? ' open' : '')}>
        <Link to="/" className="lbrand"><EmblemMark /><span><b>EEA One</b><small>Ethiopian Economics Association</small></span></Link>
        <nav aria-label="Landing">
          <button type="button" onClick={() => jump('features')}>Features</button>
          <button type="button" onClick={() => jump('association')}>The association</button>
          <Link to="/companion" onClick={() => setMenu(false)}>Research Companion</Link>
        </nav>
        <div className="lnavend"><ThemeToggle /><button type="button" className="lmenubtn" aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} onClick={() => setMenu(m => !m)}>{menu ? <X size={20} /> : <Menu size={20} />}</button></div>
      </header>
      {menu && <div className="lmenushade" onClick={() => setMenu(false)} />}

      <section className="lhero">
        <div className="lherocopy">
          <span className="eyebrow">Ethiopian Economics Association · since 1991</span>
          <h1>One calm office for Ethiopia's economists.</h1>
          <p>Requests, approvals, finance, publications and members in one place, in English and Amharic, built around how EEA already works.</p>
          <div className="lctas">
            <Link to="/today" className="button primary big">Open the office <ArrowRight size={18} /></Link>
            <Link to="/companion" className="button secondary big">Explore the Research Companion</Link>
          </div>
          <ul className="lticks">
            <li><Check size={16} />Works on phones and desktops</li>
            <li><Check size={16} />Light and dark</li>
            <li><Check size={16} />Demo data only</li>
          </ul>
          <HighlandRidge />
        </div>
        <div className="lherovisual">
          <div className="lshelftitle"><span>Accomplishments</span><small>Reports, recognitions and milestones of the association</small></div>
          <GeezImprint items={[
            { src: coverOutlook, alt: 'Ethiopia’s Macroeconomic Performance and Outlook report cover', caption: 'Ethiopia’s Macroeconomic Performance and Outlook', kind: 'Report' },
            { src: coverQmu, alt: 'Quarterly Macroeconomic Update cover', caption: 'Quarterly Macroeconomic Update', kind: 'Report' },
            { src: photoForum, alt: 'Evidence use for Policy Making forum poster', caption: 'Evidence use for Policy Making forum', kind: 'Forum' },
            { src: photoPartnership, alt: 'EEA and Debre Markos University partnership signing', caption: 'Partnership with Debre Markos University', kind: 'Partnership' },
            { src: photoSigning, alt: 'Officials at an EEA partnership signing', caption: 'Research partnership signing', kind: 'Partnership' },
            { src: photoTraining, alt: 'An EEA training session', caption: 'Training and capacity building', kind: 'Training' },
          ]} />
          <div className="lfloat card1">
            <span className="eyebrow">Needs you now</span>
            <b>Ask for travel money</b>
            <small>Selamawit Abebe · Hawassa survey</small>
            <strong>Br 18,400</strong>
            <span className="lmini"><Check size={14} />Approve</span>
          </div>
          <div className="lfloat card2">
            <span className="eyebrow">Monthly spending</span>
            <svg viewBox="0 0 200 70" className="lspark"><path d="M2 60 C 30 52 40 40 62 44 S 98 30 120 34 S 160 14 198 8" /></svg>
            <small>Br 96,000 in December, inside plan</small>
          </div>
        </div>
      </section>

      <section className="lstats" aria-label="EEA in numbers">
        {[['1991', 'Founded'], ['5,593', 'Members'], ['186', 'Conference papers this year'], ['12.4k', 'Research reads a month']].map(([n, l]) => <div key={l}><b>{n}</b><span>{l}</span></div>)}
      </section>

      <section className="lfeatures" id="features">
        <div className="lhead"><span className="eyebrow">What EEA One does</span><h2>The everyday work of the association, in one place.</h2></div>
        <div className="lgrid">
          {features.map(([Icon, t, d]) => <article key={t} className="lfeature"><span className="licon"><Icon size={22} /></span><h3>{t}</h3><p>{d}</p></article>)}
        </div>
      </section>

      <section className="lreel" id="route" aria-label="How a request moves">
        <div className="lreelphoto lreelmap"><img src={requestRoute} alt="" /></div>
        <div className="lreelshade" />
        <div className="lreelcopy">
          <span className="eyebrow">Watch a request move</span>
          <h2>From a researcher's phone to a paid advance, without paper.</h2>
          <div className="lroute">
            {route.map((s, i) => <div key={s} className="lstep" style={{ animationDelay: `${i * 1.2}s` }}><i>{i + 1}</i><span>{s}</span></div>)}
            <div className="lbeam"><b /></div>
          </div>
        </div>
      </section>

      <section className="lassoc" id="association">
        <div className="lhead"><span className="eyebrow">From the association</span><h2>Built for the people who do the work.</h2></div>
        <div className="peoplestrip" aria-label="Photos of EEA people at work">
          {[{ src: photoPartnership, alt: 'EEA and Debre Markos University partnership signing', caption: 'Partnership with Debre Markos University' },
            { src: photoSigning, alt: 'Officials at an EEA partnership signing', caption: 'Research partnership signing', pos: 'center 18%' },
            { src: photoTraining, alt: 'An EEA training session', caption: 'Training and capacity building' }].map((f, k) => <figure key={f.caption} style={{ animationDelay: `${k * 120}ms` }}><img src={f.src} alt={f.alt} decoding="async" style={{ objectPosition: (f as { pos?: string }).pos || 'center' }} /><figcaption>{f.caption}</figcaption></figure>)}
        </div>
        <p className="lcredit">Photos: Ethiopian Economics Association, eea-et.org</p>
      </section>

      <section className="lcta">
        <h2>Ready to see a day at EEA?</h2>
        <p>Open the office as the Team Leader Macroeconomy and approve your first request.</p>
        <Link to="/today" className="button primary big">Open EEA One <ArrowRight size={18} /></Link>
      </section>

      <footer className="lfooter">
        <div className="lfootmain">
          <div className="lfootbrand">
            <Link to="/" className="lfootlogo" aria-label="EEA One home"><EmblemMark /><span><b>EEA One</b><small lang="am">የኢትዮጵያ ኢኮኖሚክስ አሶሴሽን</small></span></Link>
            <p>The association's office, research and members in one place, in English and Amharic.</p>
            <Link to="/today" className="button primary">Open the office <ArrowRight size={16} /></Link>
          </div>
          <nav className="lfootcol" aria-label="Explore">
            <h4>Explore</h4>
            <button type="button" onClick={() => jump('features')}>What EEA One does</button>
            <button type="button" onClick={() => jump('route')}>How a request moves</button>
            <button type="button" onClick={() => jump('association')}>The association</button>
            <Link to="/companion">Research Companion</Link>
          </nav>
          <nav className="lfootcol" aria-label="Workspace">
            <h4>Workspace</h4>
            <Link to="/login">Sign in</Link>
            <Link to="/today">Today</Link>
            <Link to="/research">Publications</Link>
            <Link to="/ask">Help</Link>
          </nav>
          <div className="lfootcol">
            <h4>The association</h4>
            <a href="https://eea-et.org" target="_blank" rel="noreferrer">eea-et.org <ExternalLink size={13} /></a>
            <span>Lemi Kura, Addis Ababa</span>
            <span>Serving Ethiopia's economists since 1991</span>
          </div>
        </div>
        <div className="lfootbar">
          <span>© {new Date().getFullYear()} EEA One · clickable demo with sample data, not live records</span>
          <span>Photos: Ethiopian Economics Association</span>
          <button type="button" className="lfoottop" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}><ArrowUp size={15} />Back to top</button>
        </div>
      </footer>
    </div>
  )
}
