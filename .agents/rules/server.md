---
trigger: always_on
description: "Backend Clean Architecture, Tactical DDD invariants, Use Cases, Mappers, Drizzle single-round-trip performance, DI composition, and fail-fast config."
---

# Server Rules (`SRV-*`)

Applies to `src/server/**` and `src/server-functions/**` alongside `ARCH-03`–`ARCH-07`.

## Reference Gate (Read Relevant Section Before Designing/Editing Domain Layer)

- `SRV-01`–`SRV-07` (Boundaries & Tactical DDD): `.agents/references/rules/server/boundaries-and-domain.md`
- `SRV-08`–`SRV-12` (Application & Use Cases): `.agents/references/rules/server/application-and-use-cases.md`
- `SRV-13`–`SRV-16` (Infrastructure, Drizzle Perf & Good/Bad Examples): `.agents/references/rules/server/infrastructure-and-drizzle.md`
- `SRV-17`–`SRV-19` (Composition, Gateway & Env Config): `.agents/references/rules/server/composition-gateway-config.md`

---

## Boundaries & Dependency Direction (`SRV-01` – `SRV-03`)

- **`[SRV-01]` Inward Dependency Only**: Flow MUST stay `Infrastructure -> Application -> Domain`. `src/server/domain/` MUST NOT import from `application/`, `infrastructure/`, `composition/`, `server-functions/`, or external libraries except `src/shared/**` (`#/shared/**`) *(keeps domain pure and testable)*.
- **`[SRV-02]` Server Boundary**: `src/server-functions/` is the sole gateway into `src/server/`. `src/routes/`, `src/client/`, hooks, components, and caches MUST NOT import `src/server/` directly *(prevents client-server coupling)*.
- **`[SRV-03]` RPC Caller Ownership**: Only route `beforeLoad`/`loader` and `src/client/caches/**` may call `src/server-functions/`; Screens, Components, and Feature Hooks MUST NOT call them directly *(centralizes network I/O and cache invalidation)*.

---

## Domain Layer: Tactical DDD (`SRV-04` – `SRV-07`)

- **`[SRV-04]` Rich Entities & Invariants**: Encapsulate Entity/Aggregate state with `private`/`protected` fields + readonly getters, mutating ONLY via domain methods (e.g., `user.updateProfile(...)`). MUST NOT expose public setters or anemic models with rules scattered in Use Cases *(protects consistency boundary)*.
- **`[SRV-05]` Factory vs. Reconstitution**: Create new aggregates via static `Entity.create(...)` (UUID, defaults, invariants); reconstitute existing rows via `constructor` or static `reconstitute(...)` inside Repositories ONLY. Use Cases MUST NOT invoke `new Entity(...)` directly *(separates creation invariants from persistence hydration)*.
- **`[SRV-06]` Pure Repository Interfaces**: Define contracts in `src/server/domain/<module>/<entity>.interface.ts` (or `interfaces/`) accepting/returning Domain Entities or primitives only; MUST NOT reference Drizzle rows, DB tables, SQL types, or DTOs *(enforces Dependency Inversion)*.
- **`[SRV-07]` Transport-Free Domain Errors**: Subclass `DomainError` in `src/server/domain/common/errors.ts`; MUST NOT couple domain errors to HTTP status codes (`404`/`500`), RPC protocols, or UI presentation *(separates business violations from transport)*.

---

## Application Layer (`SRV-08` – `SRV-12`)

- **`[SRV-08]` One Use Case per File**: Create `<action>-<entity>.use-case.ts` with a single class and `execute(...)` method having an explicit return type; MUST NOT bundle CRUD into monolithic/plural services (`<domain>s.use-cases.ts`) *(isolates change impact and testing)*.
- **`[SRV-09]` Explicit Input DTOs**: Define named input objects (`Create<Domain>Input`, `Update<Domain>Input`); MUST NOT pass scattered positional arguments *(keeps signatures extensible and clear)*.
- **`[SRV-10]` Orchestrator Only**: Use Cases MUST ONLY fetch entity -> invoke domain method -> persist via repository -> map to DTO. MUST NOT contain business rules, calculations, invariant checks, SQL, or Drizzle ORM calls *(keeps business logic inside Domain)*.
- **`[SRV-11]` Anti-Corruption Mappers**: Define mappers in `src/server/application/mappers/` as classes with static methods (e.g., `OwnerMapper.toDto(owner)`) imported via `#/server/application/mappers/...`. MUST NOT return Domain Entities across Application boundary, use standalone mapper functions, or use cross-layer relative imports *(prevents internal domain leakage)*.
- **`[SRV-12]` Atomic Multi-Aggregate Writes**: Wrap multi-aggregate/multi-table writes in `IUnitOfWork.withTransaction(...)` from Domain Common Abstraction; MUST NOT open DB driver or Drizzle transactions directly in Use Cases *(keeps ACID orchestration persistence-agnostic)*.

---

## Infrastructure & Performance (`SRV-13` – `SRV-16`)

- **`[SRV-13]` Repository Encapsulation**: Implement Domain repository interfaces in `src/server/infrastructure/<module>/` using `private toEntity(row): Entity`; MUST NOT leak table columns, Drizzle helpers, or DB/API shapes outside the Repository *(decouples data model from behavioral model)*.
- **`[SRV-14]` Single Round-Trip Queries**: Prefer `onConflictDoUpdate` upserts, `WHERE` + `.returning()` on `UPDATE`/`DELETE`, and batch/join/relational queries over N+1 loops. MUST NOT issue redundant pre-`SELECT` queries before `DELETE`/`UPDATE` when `WHERE` guards suffice *(eliminates latency and connection bottlenecks)*.
- **`[SRV-15]` CQRS Direct Projections**: Read-only/search/complex pagination queries MAY project directly to DTOs without reconstituting full Aggregate Roots *(avoids unnecessary hydration CPU/memory overhead)*.
- **`[SRV-16]` Implicit Context Isolation**: Manage transaction/request context via `AsyncLocalStorage` in `src/server/infrastructure/drizzle/` (or `http/request-context.ts`) so repositories auto-switch `tx` vs `db`. MUST NOT pass `tx`, `DrizzleTx`, or `Client` into Domain Repository signatures (`save(entity, tx)`) *(preserves pure Domain contracts)*.

---

## Composition, Gateway & Config (`SRV-17` – `SRV-19`)

- **`[SRV-17]` Pure Manual DI**: Wire repository/UoW singletons in `src/server/composition/repositories.ts`, per-module use cases in `src/server/composition/<module>.container.ts`, and re-export in `src/server/composition/container.ts`. MUST NOT instantiate concrete repositories (`new ConcreteRepository()`), touch `db` inside Use Cases/Services, or use reflection DI frameworks *(keeps dependency graph fast and mockable)*.
- **`[SRV-18]` Thin RPC Gateway**: Keep `src/server-functions/` strictly aligned to `ARCH-06` and `ARCH-07`; MUST NOT place business logic, heavy data transformation, or DB queries in server functions.
- **`[SRV-19]` Fail-Fast Env Validation**: Validate all server env vars at startup via Zod in `src/server/config/env.ts`; MUST NOT scatter raw `process.env` reads across Domain, Application, or Infrastructure *(catches missing config before serving requests)*.
