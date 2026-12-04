# Vet Care ERP (`vet-care`)

Vet clinic ERP web frontend built with Bun, TanStack Start (React 19, Router, Query, Form, Table), Tailwind CSS v4, shadcn/ui, Zod, Nitro, and Biome.

## Setup & Commands

**Bun-only** — never use `npm`, `pnpm`, `yarn`, `npx`, or `node`.

```bash
bun install
cp .env.example .env # set API_BASE_URL
bun run dev          # http://localhost:3000
```

- `bun run build` / `bun run preview` — Production Nitro build / preview
- `bun run generate-routes` — Regenerate TanStack Router tree
- `bun run check` / `bun run lint` / `bun run format` — Biome check, lint, and auto-format

## Environment (`.env.example`)

- `API_BASE_URL` *(required)* — Upstream API base URL
- `API_TIMEOUT_MS` — Request timeout ms (`1000`–`60000`, default `10000`)
- `APIDOG_TOKEN` — Optional Apidog Cloud Mock token
- `REQUIRE_SESSION_COOKIE` — Enforce `session_id` cookie (`true` | `false`, default `true`)

## Docs & Agent Pointers

- **Rules** *(Bun-only; follow `REF-GATE` before planning/editing)*: [`.agents/rules/`](.agents/rules/) · [`.agents/references/rules/`](.agents/references/rules/)
- **Skills**: [`.agents/skills/`](.agents/skills/)
- **Specs**: [`docs/BusinessDomain/`](docs/BusinessDomain/) · [`docs/Database/`](docs/Database/)
