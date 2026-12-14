---
trigger: always_on
description: "Global repository hygiene, TypeScript/import discipline, Bun runtime, shared Zod schemas, and mandatory reference read protocol."
---

# Global Rules & Reference Gate

## Mandatory Reference Gate (`REF-GATE`)

Before planning, creating files, or editing code in any governed domain—or when hitting edge cases, design trade-offs, or potential conflicts—you **MUST** call `read_file` on the matching `.agents/references/rules/<domain>/<topic>.md` file at least once per session, verify exact rationale and examples, and cite applied Rule IDs (`GLOB-*`, `SCHEMA-*`, `ARCH-*`, `SRV-*`, `CLI-*`) in architectural explanations.

- `GLOB-01`–`GLOB-11`: `.agents/references/rules/globals/repo-and-typescript.md`
- `SCHEMA-01`–`SCHEMA-07`: `.agents/references/rules/globals/shared-schemas.md`

---

## General Invariants (`GLOB-*`)

- **`[GLOB-01]` Inspect Before Coding**: Understand repository architecture and dependency flow before editing or creating code. MUST NOT start coding from a request before inspecting existing structure and patterns *(prevents misaligned dependencies and unnecessary tech debt)*.
- **`[GLOB-02]` Import Depth & Alias**: Use `./` or `../` only; deeper imports (`../../`+) MUST use `#/` (`./src/*`). MUST NOT use deep relative imports *(decouples files from directory depth during refactors)*.
- **`[GLOB-03]` Type Import Separation**: Separate `import type { ... }` from runtime imports; MUST NOT mix types and values in one import *(keeps type-only vs runtime dependencies explicit)*.
- **`[GLOB-04]` Explicit Named Imports**: Use named imports for actual symbols used (`import { useMemo } from "react"`); MUST NOT use wildcard `import * as ...` *(avoids opaque namespace objects)*.
- **`[GLOB-05]` No Barrel Files**: Import directly from source files; MUST NOT create or expand re-export barrel files *(prevents circular dependencies, hidden edges, and poor tree-shaking)*.
- **`[GLOB-06]` Narrow Scope**: Enforce rules on new and modified code within task scope; MUST NOT refactor unrelated existing violations *(minimizes blast radius and regression risk)*.
- **`[GLOB-07]` Reuse Existing Abstractions**: Search existing hooks, caches, wrappers, and helpers before creating new ones; MUST NOT duplicate existing abstractions *(prevents parallel solutions for one problem)*.
- **`[GLOB-08]` Root-Cause Type Safety**: Fix type errors and architecture conflicts at root cause; MUST NOT use `any`, unsafe casts, duplicated types, or layer bypasses *(prevents masking contract bugs until runtime)*.
- **`[GLOB-09]` Boundary Conflict Escalation**: Architectural boundaries are invariants, not preferences. When a requirement appears to conflict, STOP, explain the conflict, and propose compliant alternatives *(protects system integrity over hasty compliance)*.
- **`[GLOB-10]` Never Bypass Boundaries**: Satisfy requirements within architecture, not by breaking it; MUST NOT take shortcuts that create invalid dependencies, hidden responsibilities, or higher coupling.
- **`[GLOB-11]` Bun Only**: Use `bun` exclusively (`bun install`, `bun run <script>`, `bun x <pkg>`, `bun <file>`); MUST NOT use `pnpm`, `npm`, `yarn`, `npx`, or `node` *(protects `bun.lock` and `node_modules` integrity)*.

---

## Shared Contracts (`SCHEMA-*`)

- **`[SCHEMA-01]` Single Source of Truth**: Check `src/shared/schemas/**` before defining/editing any cross-boundary DTO, payload, response, or params; MUST NOT define identical shapes separately in `src/server/` and `src/client/` *(prevents schema drift)*.
- **`[SCHEMA-02]` Zod-First Derivation**: Define shared contracts as Zod schemas in `src/shared/schemas/**` and derive TS types via `z.infer<typeof Schema>`; MUST NOT hand-maintain separate `interface`/`type` DTOs *(guarantees compile-time and runtime parity)*.
- **`[SCHEMA-03]` Direct Contract Consumption**: `src/server/`, `src/server-functions/`, `src/client/caches/`, and features MUST import shared schemas or inferred types directly; MUST NOT copy, recreate, or create equivalent local DTOs *(propagates validation changes immediately)*.
- **`[SCHEMA-04]` Boundary-Only Scope**: Store only cross-boundary DTOs, requests, responses, and params in `src/shared/schemas/**`; MUST NOT move server internals, DB models, or client-only UI state there *(prevents internal coupling)*.
- **`[SCHEMA-05]` Strict 3-File Domain Module Folders**: Place every business domain module under `src/shared/schemas/<plural-module>/` split into ALL THREE singular-prefixed files: `<singular>-enums.schema.ts`, `<singular>-inputs.schema.ts`, and `<singular>-responses.schema.ts` (if a layer has no active schemas yet, create it with `export {};` and a reserved comment). Reserve root `src/shared/schemas/*.schema.ts` strictly for cross-cutting infrastructure primitives (e.g., `pagination.schema.ts`) and untouched legacy snapshots (`appointments-old.schema.ts`) *(guarantees uniform discovery and prevents monolithic schema files)*.
- **`[SCHEMA-06]` Unidirectional Flow & Contract-First Mocks**: Import strictly downward within a domain module (`*-enums` -> `*-inputs` -> `*-responses`), NEVER reverse, and NEVER create `index.ts` barrels (`GLOB-05`). For client-mocked or pre-backend features, author their Zod DTO and input schemas in `src/shared/schemas/<plural-module>/` from day one (Contract-First) so `caches/<module>/mocks/` and `features/` share verified contracts ready for backend cutover.
- **`[SCHEMA-07]` Cross-Module Schema Composition**: Reuse existing enums, regex constants, or DTO fragments across modules via direct file imports (`#/shared/schemas/<module>/<singular>-*.schema`); MUST NOT re-declare duplicate regexes, enum tuples, or identical object shapes across domains *(prevents silent validation drift)*.
