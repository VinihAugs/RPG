# Arcane Registry

[Português brasileiro](README.pt-BR.md) · [日本語](README.ja.md)

[Audit](docs/AUDIT.pt-BR.md) · [Deployment](DEPLOY_GUIDE.md) · [Google](GOOGLE_OAUTH_SETUP.md) · [Licenses](THIRD_PARTY_NOTICES.md)

Keep character sheets between tabletop sessions. Create a character, update health and attributes, track items and prepared spells, save notes and roll dice from the sheet. Each player signs in separately.

The interface supports Brazilian Portuguese, English and Japanese. The top selector defaults to the browser language with a pt-BR fallback. Only the language preference goes into localStorage. i18next and react-i18next load local catalogs. Domain IDs map existing Portuguese database values to localized labels. Player names, equipment, spells and notes are unchanged.

[Arcane Legacy · visual comparison and tests](docs/redesign/README.md)

![Character sheet](docs/screens/en/sheet.png)

[Sign in](docs/screens/en/login.png) · [Characters](docs/screens/en/characters.png) · [Dice](docs/screens/en/dice.png) · [Mobile](docs/screens/en/mobile.png)

## Run locally

Use Node 22.24, npm 10 and a running local MongoDB instance or a dedicated Atlas database. From the repository root run

~~~sh
npm ci
node -e "const fs=require('node:fs');for(const app of ['frontend','backend']){const f='apps/'+app+'/.env';fs.writeFileSync(f,fs.readFileSync(f+'.example','utf8').replace('JWT_SECRET=','JWT_SECRET='+require('node:crypto').randomBytes(48).toString('hex')),{flag:'wx'})}"
npm run dev
~~~

The command creates new environment files once and refuses to overwrite existing files. Open [the app](http://127.0.0.1:8080/auth), select English and choose Register, register a fictional account and click Add character. No seed or Google account is required. Use MANAGE CHARACTERS to delete a character.

| Variable | Scope and purpose |
|---|---|
| MONGODB_URI | API only. Default example uses arcane on loopback. For Atlas, restrict network access and grant access only to required collections. |
| JWT_SECRET | API only. Generate a unique random secret per environment, minimum 32 bytes. Rotate before any deployment. |
| FRONTEND_URL | Exact browser origin without trailing slash. Production requires HTTPS. |
| PORT, NODE_ENV | API port 3001 by default. Set production in deployment. |
| VITE_API_URL | Public API base including /api. Omit for same-origin production. |
| GOOGLE_CLIENT_ID, VITE_GOOGLE_CLIENT_ID | Optional matching public web client IDs on API and SPA. Register the exact JavaScript origin with Google. Never put a client secret in Vite. |

## Architecture and data

~~~mermaid
flowchart LR
  Browser[apps/frontend · React + TypeScript] -->|HTTPS JSON · Bearer| API[apps/backend · Express]
  API -->|Mongoose| DB[(MongoDB)]
  Domain[packages/domain] --> Browser
  Domain --> API
~~~

npm Workspaces keeps one lockfile. Vite splits routes. Tailwind and shadcn/ui provide the interface. TanStack Query caches private reads in memory and clears them when credentials change. Express 5 forwards async errors to one handler. Zod validates requests. The pure domain module is shared directly, with no separate build.

Users have a unique lowercased email, bcrypt hash or unique Google subject and a session version. Characters reference the owner by ObjectId and embed attributes, combat, equipment, spells and notes. Lists use an owner and creation index. The editor submits the document version to detect concurrent changes. Reload on conflict. Save changes before switching tabs.

Project simplifications use floor((score − 10) / 2), base class HP plus Constitution modifier and armor class 10 plus Dexterity modifier. Level and XP are independent. Gear does not adjust armor automatically. Dice use Math.random with 1–20 dice and a single bonus from −100 to +100. No public verification, roll history or automatic skill progression.

## API

Paths relative to /api. Private routes require Authorization with a Bearer token.

| HTTP | Path | Access |
|---|---|---|
| GET | /health | Public |
| POST | /auth/register, /auth/login, /auth/google | Public |
| GET, PUT, POST | /auth/me, /auth/profile, /auth/change-password respectively | Private |
| GET, POST | /characters (GET accepts ?page=1, 30 per page) | Owner |
| GET, PUT, DELETE | /characters/:id | Owner |
| POST | /characters/:id/heal, /characters/:id/damage | Owner |
| GET | /users/stats, /users/export | Owner |
| GET | /classes, /races, /character-icons | Public legacy catalogs in database person, optional |

A signed JWT lasts one hour. sessionStorage survives reloads within a tab and remains readable by injected scripts. Logout clears local state. A copied token works until expiry or password change. No refresh tokens. Google ID tokens are verified server-side using the configured audience. Accounts are never linked by matching email alone. Another owner’s ID returns 404.

## Checks and deployment

~~~sh
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium
npm run e2e
npm audit
~~~

tests/ uses Node, Supertest, disposable MongoDB, Playwright and axe. The first run downloads MongoDB unless MONGOMS_SYSTEM_BINARY points to an installed executable. Tests create their own URI and secrets. SCREENSHOTS=1 refreshes docs/screens. GitHub Actions runs these checks on pushes and pull requests.

Use npm run dev:frontend or npm run dev:backend independently. Deploy apps/frontend/dist on static hosting with SPA fallback. Run npm start at the root for the API. For same-origin hosting, route /api before the fallback, terminate TLS, protect static assets with a CSP and monitor GET /api/health. The API ignores forwarded IPs by default. Configure only known proxies before relying on IP limits. Limits are per process. Multiple replicas need a shared store.

Playwright covers three languages at two viewport sizes. Google tests use local tokens and mock key delivery. Real provider verification requires staging credentials.

## Deployment and credits

The documented setup uses Vercel for the SPA, Render for the API and Atlas for an isolated database. Configure VITE_API_URL for the frontend. TRUST_PROXY_HOPS on the server defaults to 0. Change it only after verifying the proxy topology. See the [deployment guide](DEPLOY_GUIDE.md). No production URL is confirmed.

Next steps include physical device testing, Japanese editorial review and clearance for optional catalog data. Original project by Vinicius with AI-assisted maintenance. [MIT](LICENSE) applies to the project code. See [SRD, illustration and component notices](THIRD_PARTY_NOTICES.md).
