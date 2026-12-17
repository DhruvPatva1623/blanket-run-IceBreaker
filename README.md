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

If `amplify_outputs.json` is missing (or you run `npm run dev:demo`), the app starts in local preview mode. Pick one of the three demo roles and try the current screens: stock, needs, matching pickups, claiming, the need-changed warning, release and delivery. Data lives in `localStorage`; open a second tab with another role to see live updates. This preview is temporary and does not replace the Amplify backend.

## Project structure

```
blanket-run/
  amplify/        backend: auth, data models, Lambda functions
  src/            React app (screens, components)
  docs/           PRD and architecture diagram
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
