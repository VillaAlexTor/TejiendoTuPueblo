# Build and deployment guide

**GenHacks 2026 · Released and submitted.** [Play the campaign](https://villaalextor.github.io/TejiendoTuPueblo/?play) · [View the entry](https://devpost.com/software/tejiendo-tu-pueblo-weave-your-village) · [Read the verification report](docs/playtests.md)

The [release specification](PROJECT_SPEC.md) describes the game. [AGENTS.md](AGENTS.md) covers repository conventions. The [original sprint prompts and seed templates](https://github.com/VillaAlexTor/TejiendoTuPueblo/blob/0aa8b36f34168f47e0ec4b73580925202bd3b2c0/BUILD.md) are preserved in the development history.

## Run the game

Use Node.js 24 or later with npm. Run each command block from the repository root in a separate terminal.

```bash
cd web
npm ci
npm run dev
```

Open the address Vite prints. The [default cover](http://localhost:5173/) includes two practice decisions and the bilingual demo. [Direct play](http://localhost:5173/?play) opens the floating house. The game includes the village art, fonts, music, films and bilingual lessons. It runs without provider credentials.

## Run the optional service

Use Go 1.22 or later. The Go binary reads its process environment. It can serve local lessons without a provider.

```bash
cd server
go run ./cmd/server
```

Vite forwards `/api` to port 8080 by default. Open [local health](http://localhost:8080/api/health) to see the configuration. For hosted answers, copy [server/.env.example](server/.env.example) to the ignored `server/.env`, set the key and model privately, then use the [Bash launch instructions](README.md#run-locally) or supply the environment through the deployment platform.

| Setting | Where it belongs | Purpose |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Web build | Public service origin for a separately hosted API. Leave unset for the Vite development proxy. |
| `PORT` | Server | HTTP port, default 8080. Railway supplies its own port. |
| `ALLOWED_ORIGIN` | Server | Additional comma-separated origins. The production Pages origin and local Vite origins are built in. |
| `GROQ_API_KEY`, `GROQ_MODEL` | Server | Both enable hosted inference. Only the server receives the key. |
| `GROQ_BASE_URL` | Server | Groq’s OpenAI-compatible API base. |
| `GLOBAL_DAILY_LIMIT` | Server | Process-wide daily cap on model attempts. See [provider limits](docs/hosting.md#groq). |

## Reproduce the release checks

Install the web dependencies first. Playwright uses the installed Edge browser on Windows. On Linux and macOS, run `npx playwright install chromium` from `web` before running the browser tests.

```bash
cd web
npm run lint
npm test
node scripts/check-i18n.mjs
npm run build -- --base=/TejiendoTuPueblo/
npm run test:campaign
```

The campaign tests start a preview of `web/dist` on port 4175. The base path matches the published site. Rebuild after client changes before rerunning them.

```bash
cd server
go vet ./...
go test ./...
go build ./...
```

The [browser report](docs/playtests.md) maps each journey to its tests. The [guide evaluation](docs/guide-evaluation.md) includes focused commands for the bilingual case matrix.

## Deployment

[GitHub Actions](.github/workflows/ci.yml) builds and tests the client, checks locale keys, scans the bundle for credential patterns and checks the Go service. After both jobs pass on `main`, the publish job deploys the tested Pages artifact. Its API origin is `https://tejiendotupueblo-production.up.railway.app`.

Railway builds [server/Dockerfile](server/Dockerfile) from the repository root. [railway.toml](railway.toml) watches `server/**` and `railway.toml`, checks `/api/health` with a 30-second timeout and allows three restart attempts on failure. The API root redirects to the game. Changing the hosted model or key only requires a server deployment. Changing the API origin also requires a client rebuild.

The [hosting guide](docs/hosting.md) covers plan expiry, provider limits and a live check that distinguishes a hosted answer from a local or cached reply.
