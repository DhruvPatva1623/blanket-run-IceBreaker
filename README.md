# blanket-run-IceBreaker
Live volunteer board that turns donated blankets and jackets into deliveries. Shows stock, shelter needs and pickups, and prevents double claims. Built on AWS Amplify, Lambda and DynamoDB.

# Blanket Run

A live board that helps volunteers turn a pile of donated blankets and jackets into useful deliveries.

Built for the WeMakeDevs AWS Winter hackathon.

## The problem

Winter donations pile up at collection points while shelters run short. Volunteers need one shared view of three things:

- What each collection point has
- What nearby shelters have asked for
- Which pickups volunteers have already claimed

The hard part is keeping stock accurate when two volunteers claim the same bundle, or when a shelter's needs change mid-route.

## What it does

- Collection points list stock and update counts across blankets, jackets and essential supplies.
- Shelters post, edit and cancel needs.
- Volunteers see open pickups, claim one, and mark it delivered.
- Only one volunteer can claim a pickup, enforced with a DynamoDB conditional write.
- If a shelter changes a need after a claim, the volunteer sees a warning.
- The board updates live without a refresh.

### Expanded core features (from the extended feature brief)

- **Donors** can contribute money (with optional category priority budgets) or physical items, and get an impact dashboard with totals, preferences, communities supported and verified delivery records.
- **Inventory** supports blankets, jackets, food essentials (wheat, rice, fruits), notebooks, sanitary products, medicines and clothes.
- **Volunteers** submit community surveys with demographics, living conditions, GPS and required resources. Surveys stay pending until verified.
- **Coordinators** approve or reject surveys, assign priority levels from vulnerability scores, and allocate available stock to the highest-priority communities. Substitutions are recommended automatically when the requested item is short (for example wheat to fruits/rice).
- **Delivery verification** includes pickup verification codes, recipient acknowledgement and delivery timestamps. All important actions are written to an audit log.

## Architecture

Users (collection point, shelter, volunteer) use a React app hosted on Amplify. Cognito handles login. Amplify Data (AppSync) serves the API and live updates. Lambda holds the claim and matching logic, and DynamoDB stores everything.

[Add architecture diagram image here: docs/architecture.png]

## Tech stack

| Layer | Tool |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS |
| Hosting and backend | AWS Amplify Gen 2 |
| Login | Amazon Cognito |
| API and live updates | AWS AppSync (Amplify Data) |
| Business logic | AWS Lambda (TypeScript) |
| Database | Amazon DynamoDB |

## Getting started

Prerequisites: Node.js 20 or later, an AWS account, and AWS credentials set up locally.

```bash
git clone https://github.com/[your-username]/blanket-run.git
cd blanket-run
npm install
npx ampx sandbox
npm run dev
```

The sandbox command creates a personal cloud backend for development. Open the local URL that Vite prints.

### Temporary preview (no AWS needed)

If `amplify_outputs.json` is missing or incomplete (a placeholder without `auth` / `data` config), or if you run `npm run dev:demo`, the site starts in local preview mode. The public website pages work as normal, and `/app` opens a preview entry: confirm the Terms of Use and Privacy Policy, then pick one of the five demo roles — collection point, shelter, volunteer, donor or coordinator.

All features work against sample data in `localStorage`: stock, needs, matching pickups, claiming, the need-changed warning, release and delivery, donations, community surveys, coordinator verification and allocation, substitution and delivery codes. Open a second tab with another role to see live updates. Reset the sample data from the preview banner or the app entry. This preview does not replace the Amplify backend.

## Website pages

The frontend is an official-style site with a shared header, footer, cookie banner and legal pages. Routing is a small dependency-free History API router (`src/router.tsx`).

| Route | Page |
| --- | --- |
| `/` | Home — live board preview, process, roles, safeguards, FAQ |
| `/how-it-works` | Seven-step process, safeguards and FAQ |
| `/roles` | Role guide, responsibilities and shared rules |
| `/about` | Mission, scope (what Blanket Run is / is not), principles, stack |
| `/contact` | Contact form (opens your email app), direct contacts, emergency notice |
| `/privacy` | Privacy Policy (collected data, consent, rights, grievances) |
| `/terms` | Terms of Use (accounts, roles, acceptable use, liability) |
| `/cookies` | Cookie Policy, storage table and cookie settings |
| `/accessibility` | Accessibility Statement |
| `/app` | App entry — Cognito sign-in in production, preview role picker in demo mode |

**Deep links on Amplify Hosting:** the router uses real paths. Add a rewrite rule that serves `/index.html` with a 200 status for `/*` so refreshing `/privacy`, `/roles` or any other page resolves to the app.

### Privacy and mandatory rules in the interface

- Cookie and local storage banner (essential only vs optional analytics) stored in `blanket-run-cookie-consent`; reopen it from the footer or the Cookie Policy page.
- Mandatory Terms + Privacy agreement before selecting a role in the app entry (preview) and the one-time role picker (production).
- Mandatory contribution declaration before recording a donation.
- Mandatory survey consent confirmation, plus a privacy guard that blocks notes containing email addresses or 10–12 digit phone/ID numbers.
- Coordinator approval requires a verification confirmation; rejection requires a short written reason.
- Mandatory consent checkbox on the contact form.
- Emergency notices in the footer and on the contact page; emergency-service, no-payment and no-tax-receipt disclaimers across the site.
- Skip-to-content links, semantic landmarks, visible focus states and reduced-motion support.

> **Before going live:** the legal pages are careful starting templates, not legal advice. Replace the placeholder addresses (`hello@`, `privacy@`, `grievance@blanketrun.org`) in `src/site/config.ts` and have the Privacy Policy, Terms and Cookie Policy reviewed for your organisation and jurisdiction.

## Project structure

```
blanket-run/
  amplify/          backend: auth, data models, Lambda functions
  public/           favicon, robots.txt
  src/
    site/           public website: pages, legal content, header/footer
    components/     shared UI: shell, role picker, cookie banner, cards
    screens/        role workspaces (point, shelter, volunteer, donor, coordinator)
    demo/           local preview backend and app entry
    lib/            client, types, actions, roles
    hooks/          live board and subscriptions
    router.tsx      lightweight History API router
  docs/             architecture notes
  README.md
```

## Roadmap

- [ ] Set up Amplify, Cognito and roles
- [ ] Data models and seed data
- [ ] Screens for the three roles
- [ ] Claim logic with conditional write
- [ ] Live board with subscriptions
- [ ] Demo polish and deploy

## Demo

Live URL: [add after deploy]
Demo video: [add link]

## Team

[Your name] - [LinkedIn or GitHub link]

## License

MIT
