# Build spec: EEA Andinet, clickable ERP mockup

Client demo for the Ethiopian Economics Association (EEA), built by YS Labs. Due tomorrow. Front end only, fake data, no backend.
Working product name: **Andinet** (Amharic አንድነት, "unity": every office moves together). Keep the name in ONE constant (`src/config.ts`) so it can change.

## The one idea that matters
Staff use Telegram, Facebook and TikTok every day and struggle with classic ERPs. So this must feel like a messaging app, not a module grid:
* Every request IS a chat thread (like a Telegram chat), with the form pinned at the top, system messages, bubbles, and **inline decision buttons** like a Telegram bot.
* Home is a **feed** of "what needs me", not menus.
* A **stories strip** (round avatars at the top of Today, like Telegram/Facebook stories) holds the daily AI briefing per area; tapping opens full screen story cards you tap through.
* A **delivery style progress tracker** on every request (Submitted, Team Leader, Finance, Cashier, Done), like tracking a parcel.
* Plain words everywhere ("Ask for travel money", not "Per diem advance requisition").
Simplicity must NOT remove intelligence: smart routing with a visible reason, AI summaries, budget checks, reminders, dashboards. Intelligence shows as small, quiet, explainable hints ("Suggested route: ... because amount is under Br 50,000"), always correctable.

## Stack (already installed, do not add packages)
React 19, TypeScript, Vite 8, Tailwind CSS 4 (via `@tailwindcss/vite`, `src/index.css` imports it), react-router-dom 7 with **HashRouter**, lucide-react icons, vitest, `@fontsource-variable/inter`, `@fontsource/noto-sans-ethiopic` (400, 600, 700). No other dependencies, no network calls, no external images (use initials avatars, inline SVG, CSS).

## Structure
```
src/
  config.ts            app name, demo flags
  main.tsx, App.tsx    HashRouter, layout, routes
  i18n/                en.ts, am.ts, useT() hook (all UI chrome in both languages; correct, simple Amharic)
  lib/ethiopianCalendar.ts  Gregorian <-> Ethiopian conversion + formatting (month names in Amharic and English)
  lib/format.ts        Br money formatting ("Br 12,500"), relative time
  data/                people.ts (24 offices, one fictional person each, plus 3 extra staff), projects.ts, requests.ts, publications.ts, events.ts, letters.ts, store.ts, vehicles.ts, members.ts, finance.ts
  engine/workflow.ts   pure functions: route templates per request type, nextStep, decide(approve|sendBack|reject, reason), delegation lookup, audit events
  engine/workflow.test.ts, lib/ethiopianCalendar.test.ts
  state/store.tsx      React context + reducer, persisted to localStorage (key "andinet-demo-v1"), resetDemo()
  components/          AppShell, BottomTabs, SideRail, StoriesStrip, StoryViewer, FeedCard, ChatList, ChatThread, Bubble, VoiceNote, DecisionBar, ReasonSheet, ProgressTracker, Avatar, StatusPill, PersonaSwitcher, BarChart (SVG), EmptyState, DemoBadge
  pages/               one file per route below
```

## Layout
* Phone first (must look right at 390 px wide with no sideways scroll). Bottom tab bar: **Today, Chats, + (big centre button), Search, Me**. More areas reachable from Me and from Today cards.
* Desktop (>= 1024 px): Telegram Desktop layout: narrow left rail (icons for all areas), chat list column, detail pane.
* Header: app name, small "Demo data" pill, **PersonaSwitcher** ("Viewing as: Finance Head" with avatar; opens a sheet listing people grouped by area, like switching Telegram accounts). Switching persona changes Today, badges and which decision buttons appear. This is how the demo walks one request through several offices.

## Routes and screens
| Route | Screen |
|---|---|
| `/today` | Stories strip (briefings: My day, Finance, Research, Publications, Operations). Then sections: **Needs you** (cards with title, who, amount, due, one primary inline action + "Send back"), **Waiting on others** (with tracker), **Updates** (feed posts: new publication, event reminders, budget alerts). Empty state is friendly. |
| `/chats` | Telegram style list of requests and project threads: avatar, title, last message, time, unread badge, status pill. Filter chips: All, Needs me, Mine, Done. |
| `/chats/:id` | Thread: pinned request card (type icon, fields, amount, project + budget line, attachments as chips), ProgressTracker, messages (system, bubbles, voice note with fake waveform and transcript), AI "Summary of this chat" collapsible. Bottom: message box with mic button (simulated voice note) and, for the current actor, DecisionBar: **Approve**, **Send back**, **Reject** (send back and reject open ReasonSheet, reason required). Decisions post a system message, move to the next step, add audit event, show a 5 second **Undo** toast instead of confirm dialogs. "Seen" reactions never count as approval. |
| `/new` | Big friendly tiles: Ask for travel money, Buy something, Book a car, Take leave, Send or register a letter, Publish research, Record a sale or venue hire, IT help. Each opens a **one question per screen** flow (like chatting with a bot), with smart prefills (project from my team, budget line, estimated per diem), voice button, and a final review card showing the **suggested route and why**. Submitting creates a new thread. |
| `/search` | One box, results grouped (Requests, Letters, Publications, People, Projects), each shows why it matched. Recent searches chips. |
| `/ask` | "Ask Andinet" internal assistant: chat, example chips ("How much is left in the Macro survey budget?", "What is waiting for me?", "Summarise the Hawassa trip request", "ለኔ የሚጠብቁ ጥያቄዎች ምንድን ናቸው?"). Scripted answers computed from state where possible, each with links to the records used. Clearly labelled scripted demo. |
| `/projects`, `/projects/:id` | Donor funded projects: funder, period, budget vs actual per budget line (SVG bars), team, linked threads, documents. |
| `/research` | Publication pipeline board as a simple swipeable column list on phone: Draft, Team leader check, Editor review, Preparing (bilingual brief), Published. |
| `/portal` | Public **Research Companion** preview (looks like a clean social feed): brief cards with plain language summary, "2 min read", Listen button (simulated), topic chips, full publication link; **Research assistant** (bilingual, scripted, cites publications); **Premium**: individuals upload economics articles (upload form mock, simulated fee and plans, review status). |
| `/insights` | Impact and audience review: per publication reads, downloads, citations, "used by" notes (policy, media, teaching); ratings and written reviews with a **moderation queue** (Approve / Hide) for the Senior Publication Officer; simple charts; "Share report" button (simulated). |
| `/finance` | For finance roles: payment queue (Cashier pays advances with one tap), project spending summary, IGA income this month, alerts (line over 80 percent). |
| `/events` | Annual conference and events: checklist with owners (venue, transport, invitations, budget), registration count. |
| `/letters` | Letter register in and out with reference numbers (format `EEA/ED/0123/17` style, mark as configurable), routing, filed status, stamp style "Approved by" badge with time (note: not a legal signature). |
| `/operations` | Store items (stock, low stock alerts, issue requests), vehicle bookings by day, IT help requests. |
| `/members` | Members, dues status, renewals. |
| `/overview` | Executive view: health per area, waiting items per office, spending vs budget, publication reach. |
| `/me` | Profile, language switch (English / አማርኛ), date switch (Gregorian / Ethiopian), **I'm away** delegation (pick person and end date, shows in history), Reset demo. |

## Seed data and the demo story (must work end to end)
All people, amounts and projects are fictional; Ethiopian style names; amounts in Br. One person per office from this list: Office of the President; Office of the Vice President; Treasurer Bureau; EC Member; Editor in Chief and Member; Office of the Executive Director; Executive Assistant; Director, Research and Policy Analysis; Research Project Coordinator; Team Leader Trade and Industrial Development; Team Leader Macroeconomy; Team Leader Gender and Women's Economic Empowerment; Office of Welfare and Human Development; Conference Coordinator; Director, Partnership and Communication; Senior Publication Officer; Finance and Administration Head; Finance Head; Project Accountant; Junior Accountant; Cashier; IGA Manager; IT Officer; Store Keeper; Driver and Event Expediter. Plus a few researchers.

Story: a researcher on the Macroeconomy team asks for travel money for a Hawassa household survey (Br 18,400, project "Macro Outlook Survey 2027", funder fictional). Route: Team Leader Macroeconomy -> Finance Head (budget check shows 64 percent used) -> Cashier (pays advance) -> Project Accountant (settles receipts later). Same trip needs a car: vehicle booking to the Driver and Event Expediter. The survey feeds a publication "Ethiopia Macro Outlook: household prices brief" sitting in Editor review, with a plain language brief shown on the portal and reach in Insights.
Also seed about 12 other threads across offices in different states (purchase of printer toner, venue hire income, conference transport, incoming letter from a ministry, leave with delegation, IT help, a sent back request with reason, a rejected one), 6 publications with reviews (2 waiting moderation), 3 projects, store items, members.
Default persona on first load: Team Leader Macroeconomy (so "Needs you" shows the Hawassa request).

## Visual direction (distinct, calm, not generic SaaS)
* Background warm paper `#F6F3EC`, surfaces white, ink `#17212B`, muted `#5F6B76`, primary deep green `#0E5A4A`, accent amber `#E3A21A`, info blue `#2B6CB0` for links, danger `#B42318`. Own bubbles soft green `#E3F1EC`, others white.
* Inter for Latin, Noto Sans Ethiopic for Amharic (set `font-family: "Inter Variable", "Noto Sans Ethiopic", system-ui`). Base 16 px, line height 1.5.
* Rounded 16 to 20 px cards, soft shadows, pill buttons, 44 px minimum touch targets, visible focus rings, contrast AA.
* Small tasteful motion (story progress bars, card swipe in, toast), respect `prefers-reduced-motion`.
* Icons from lucide-react. Avatars: initials on a colour derived from office area.

## Quality bar
* `npm run build` passes with no TypeScript errors; `npx vitest run` passes (workflow engine: routing, approve, send back with reason, reject, delegation, undo; Ethiopian calendar: known dates, e.g. 2026-09-11 is Meskerem 1, 2019 E.C.; 2027-09-12 is Meskerem 1, 2020 E.C. because 2019 E.C. has a 6 day Pagume; 2026-12-21 is Tahsas 12, 2019 E.C.; use the standard JDN algorithm and test several dates).
* No horizontal overflow at 390 px. Works in Chrome desktop.
* Every visible string goes through i18n; Amharic text must be correct and natural (short words). If unsure of a term, use the simpler common word.
* Accessible labels on icon buttons. No console errors.
* Write `README.md`: what it is, how to run (`npm install`, `npm run dev`), the 10 minute demo script (persona switches step by step), what is simulated, and open questions for EEA (approval authority per office, per diem rules, letter numbering, paid tier and payment method, moderation policy, language and calendar preference). Avoid hyphens and dashes in README prose.
