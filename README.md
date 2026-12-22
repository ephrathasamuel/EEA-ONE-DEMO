# EEA One

EEA One is a clickable prototype of a digital office and research platform for the Ethiopian Economics Association (EEA). It shows requests and approvals, finance, research, publications, members, events, letters and operations in one place, with each role seeing only the work that is theirs. It runs entirely in the browser: there is no server, and requests, budgets and projects are demo data.

Live demo: https://eea-one-demo.vercel.app

## Run it locally

```
npm install
npm run dev
```

`npm run build` type checks and builds the app; `npx vitest run` runs the 38 unit tests.

## Try it

1. Open the demo and choose **Open the office**. The sign in page lists a login for each of the 28 roles, grouped by unit; tap one to fill it in.
2. Sign in as **Dr. Naser Yenus** (Team Leader Macroeconomy) and open the Hawassa travel request. Approve it, send it back or reject it with a reason.
3. Sign in as the **Cashier**, **Driver**, **Editor in Chief** or a **board member** to see how each role's desk on Today differs.
4. Sign in as **Prof. Mengistu Ketema** (Executive Director) to see the control tower and the Access control page, where areas can be opened or closed per person.
5. Sign in as a researcher and try the **Research desk**, which searches OpenAlex, Crossref, DOAJ and Europe PMC live.

## Where the data comes from

- **Live:** Research desk searches (OpenAlex, Crossref, DOAJ, Europe PMC).
- **From EEA's public pages:** names and titles from eea-et.org/eea-team, the four units, membership fees, logo, photos and report covers. Five accounts with no named person on that page are labelled demo stand ins.
- **Demo data:** requests, chats, budgets, projects, letters, events, members list, desk items and the Research Companion's sample publications.

## Limits of the prototype

- Data is saved in the browser only; there is no server or shared database.
- Demo passwords are kept in the code because the sign in page lists them.
- Approval limits are shown but not enforced; "I'm away" cover is recorded but does not reroute requests.
- Payments, signatures, file uploads and voice input are visual only.
