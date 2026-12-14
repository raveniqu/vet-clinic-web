---
trigger: always_on
description: "System architecture boundaries, src/ folder structure, Clean Architecture server sublayers, TanStack Start RPC pipeline, and client/hook taxonomy."
---

# Architecture Boundaries & Structure

## Reference Gate (Read Before Planning or Creating New Modules)

- `ARCH-01`–`ARCH-05` (Layers & Server Dependency Mermaid): `.agents/references/rules/architecture/folder-and-boundaries.md`
- `ARCH-06`–`ARCH-07` (RPC Gateway 4-Step Pipeline Mermaid): `.agents/references/rules/architecture/server-functions-gateway.md`
- `ARCH-08`–`ARCH-13` (Client Layers, Flow Mermaid & 4 Hook Examples): `.agents/references/rules/architecture/client-layers-and-hooks.md`

---

## Top-Level `src/` Map (`ARCH-01` – `ARCH-02`)

- **`[ARCH-01]` Top-Level Layers**:
  - `src/client/`: Frontend UI/UX, local/hook state, TanStack Query caches under **Zero Props**.
  - `src/routes/`: TanStack Router file routes (`_public/**` pathless public group, `_private/**` protected routes).
  - `src/server/`: Clean Architecture & DDD core; MUST NOT be imported directly by `src/client/` or `src/routes/`.
  - `src/server-functions/`: Sole TanStack Start RPC gateway between `src/client/` and `src/server/`.
  - `src/shared/`: Isomorphic Zod schemas, DTOs, and framework-free helpers.
- **`[ARCH-02]` Route Ownership**: `src/routes/**` owns URL routing, guards (`beforeLoad`), preload (`loader`), and head tags only; MUST NOT compose sub-UI directly (`CLI-01`).

---

## Server Boundary & RPC Gateway (`ARCH-03` – `ARCH-07`)

- **`[ARCH-03]` Server Sublayers & Flow**: `Infrastructure -> Application -> Domain <- Infrastructure`; `Composition` wires DI; `Config` validates env *(keeps core business rules framework-agnostic)*.
- **`[ARCH-04]` Domain (`src/server/domain/`)**: `<module>/` holds entities, aggregate roots, value objects, repository interfaces, and domain errors; `common/` holds shared base abstractions (`aggregate-root.base.ts`, `entity.base.ts`, `value-object.base.ts`, `errors.ts`, `unit-of-work.interface.ts`).
- **`[ARCH-05]` Application, Infrastructure, Composition, Config**:
  - `src/server/application/`: `<module>/` use cases and `mappers/` (Entity <-> DTO anti-corruption).
  - `src/server/infrastructure/`: `<module>/` repository implementations + external adapters (e.g., `drizzle/` client/schema/tx/UoW or `http/` API client/errors/request-context).
  - `src/server/composition/`: `<module>.container.ts` use case wiring + `repositories.ts` singletons.
  - `src/server/config/env.ts`: Fail-fast Zod env validation.
- **`[ARCH-06]` RPC Gateway Pipeline (`src/server-functions/`)**: Organize into `middlewares/` (e.g., `api-context.middleware.ts`, auth/logging/rate-limit) and `<module>/*.fn.ts` (or CQRS `commands/*.fn.ts`, `queries/*.fn.ts`) built with `createServerFn`. Every endpoint MUST execute: `1. Middleware -> 2. Shared Zod .validator() -> 3. Composition Use Case -> 4. Shared DTO Response`.
- **`[ARCH-07]` Server Function File Invariants**: One RPC endpoint per `*.fn.ts` exporting `<name>Fn` (e.g., `getOwnerByIdFn`); validate via `src/shared/schemas/**` with explicit DTO return type; resolve use cases ONLY from `src/server/composition/**`; MUST NOT hold business logic, state transitions, or direct DB calls.

---

## Client Boundary & Hook Taxonomy (`ARCH-08` – `ARCH-13`)

- **`[ARCH-08]` Client Sublayers**: `src/client/` comprises `caches/`, `core/`, `features/`, `shared/`, and `styles/` under Zero Props, feature cohesion, and centralized server state.
- **`[ARCH-09]` Caches (`src/client/caches/`)**: Sole owner of server-state and mocked-backend I/O (`<module>/queries/*.query.ts`, `<module>/mutates/*.mutate.ts`, `<module>/keys.ts`, `<module>/mocks/*.mock-{seed,store}.ts`, `global.ts` QueryClient + `mutationCache` Sonner toast `meta`). Keep client mocks strictly inside `<module>/mocks/` split into readonly `*.mock-seed.ts` (fixtures/builders) and stateful `*.mock-store.ts` (in-memory state + Zod `.parse()` input/output validation via `src/shared/schemas/**`), with optional `mutates/reset-*-mock.mutate.ts`. For TanStack DB use `<module>/actions/*.action.ts` and `<module>/collections/*.collection.ts`.
- **`[ARCH-10]` Core (`src/client/core/`)**: Global shell/providers (`components/`, `hooks/`, `contexts/`, `screens/` such as `app-entry-point.tsx`, `app-error.screen.tsx`, `app-not-found.screen.tsx`, `layout.tsx`, and `app-root.tsx` HTML shell without layout wrappers). Core components may accept props if unavoidable, but MUST NOT serve as an escape hatch for prop-driven feature UI.
- **`[ARCH-11]` Features (`src/client/features/<module>/`)**:
  - Multi-screen: `screens/*.tsx` (`layout.screen.tsx`, etc.); Single-screen: `screen.tsx`.
  - Feature modules contain Zero-Props `components/` (`forms/`, `ui/`), `contexts/`, `hooks/`, `models/`, and optional view subfolders.
- **`[ARCH-12]` Four Hook Types** *(consult reference for TypeScript examples)*:
  1. **Context Hooks**: Co-located inside Context Provider files, named `use*Context`.
  2. **Server State Hooks**: Wrap `src/client/caches/` in `features/**/hooks/use-<domain>.ts`; never mix with unrelated UI state.
  3. **Component Hooks**: 1:1 with a feature component (`use-<component>.ts`); owns its handlers/effects without cross-component sharing.
  4. **Shared Hooks**: Placed in `src/client/shared/hooks/**` ONLY after identical logic recurs across multiple features—never as a dumping ground.
- **`[ARCH-13]` Shared & Styles**: `src/client/shared/` holds app-wide layout wrappers (`components/` e.g., `AppShellRoot`/`Header`/`Main`/`Footer`), `hooks/`, `helpers/`, and Read-Only `shadcn/`. `src/client/styles/` holds `global.css`, Tailwind v4 directives, fonts, and OKLCH theme variables only.
