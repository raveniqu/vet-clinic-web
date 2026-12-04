# Architecture Folder Structure & Boundaries (`ARCH-01` – `ARCH-05`)

เอกสารอธิบายโครงสร้างหลักของโปรเจกต์ แผนภาพการพึ่งพาฝั่ง Server และหน้าที่ของแต่ละ Layer ภายใต้ Clean Architecture & DDD

---

## `ARCH-01` & `ARCH-02`: หน้าที่หลักของโฟลเดอร์ระดับบนใน `src/`

- `src/client/`: **Frontend & State Layer** — UI/UX, State, TanStack Query Caches ภายใต้ข้อกำหนด **Zero Props**
- `src/routes/`: **TanStack Router File Routes** — URL routing, Route Guards (`beforeLoad`), Preload (`loader`), Head tags โดยไม่ประกอบ UI ย่อย และจัดกลุ่มหน้าสาธารณะผ่าน Pathless Layout Route (`_public/**`) และหน้าเฉพาะผู้มีสิทธิ์ผ่าน `_private/**`
- `src/server/`: **Backend Domain & Core Logic** — Clean Architecture & DDD แยกขาดจาก UI ห้าม Client/Routes เรียกตรง
- `src/server-functions/`: **TanStack Start RPC Gateway** — ทางผ่านเดียวระหว่าง Client กับ Server พร้อม Middleware (Auth, Context, Validation)
- `src/shared/`: **Isomorphic Layer** — Zod Schemas, DTOs และ Utilities ที่ใช้ร่วมกันแบบไร้ Framework Side-effects

---

## `ARCH-03` – `ARCH-05`: Server Boundary (`src/server/`)

**`src/server/`**: แกนกลางฝั่งเซิร์ฟเวอร์ ออกแบบตาม Clean Architecture & DDD เพื่อแยก Business Logic ออกจาก Framework และ Database/External Services

### Sub-layers

- **Domain (`src/server/domain/`)**: กฎทางธุรกิจบริสุทธิ์ ปราศจาก dependency ภายนอก
  - `src/server/domain/<module>/`: Entity, Aggregate Root, Value Objects, Repository Interface และ Domain Error ประจำโมดูล
  - `src/server/domain/common/`: Base Classes และ Abstractions กลาง (`aggregate-root.base.ts`, `entity.base.ts`, `value-object.base.ts`, `errors.ts`, `unit-of-work.interface.ts`)
- **Application (`src/server/application/`)**: นำพา Workflow และขับเคลื่อน Use Cases
  - `src/server/application/<module>/`: Use Case Classes รับ Input สั่ง Entity ทำงาน เรียก Repository และคืนค่า DTO
  - `src/server/application/mappers/`: แปลงระหว่าง Domain Entity (Internal Model) กับ DTO เพื่อไม่ให้ Domain รั่วไหล
- **Infrastructure (`src/server/infrastructure/`)**: การติดต่อระบบภายนอกและ I/O จริง
  - `src/server/infrastructure/<module>/`: Implement Repository Interface ด้วย Drizzle ORM หรือ External API/Provider
  - `src/server/infrastructure/<external_services>/`: เช่น `drizzle/` (Database Client `db.ts`, Table Schema `schema.ts`, Transaction Context, Unit of Work) หรือ `http/` (`api-client.ts`, `errors.ts`, `request-context.ts`) และบริการภายนอกอื่น ๆ
- **Composition (`src/server/composition/`)**: ศูนย์รวม Pure Manual Dependency Injection (DI)
  - `src/server/composition/<module>.container.ts`: ประกอบ Use Cases ประจำโมดูลและ Inject Repositories เข้าไป
  - `src/server/composition/repositories.ts`: สร้าง Instance ของ Repositories, Unit of Work และ Provider ต่างๆ
- **Config (`src/server/config/`)**: ตรวจสอบและจัดการ Environment Variables (`env.ts`) ด้วย Zod แบบ Fail-fast ตอนเริ่มต้นระบบ

### Server Dependency Flow

```mermaid
flowchart TD
    Client["Client / Routes / Caches"] -->|call| SF["src/server-functions/ (RPC Gateway)"]
    SF -->|resolve| COMP["src/server/composition/ (DI)"]
    COMP --> APP["src/server/application/ (Use Cases)"]
    COMP --> INFRA["src/server/infrastructure/ (Drizzle / HTTP)"]
    APP --> DOM["src/server/domain/ (Entities & Rules)"]
    APP --> SHARED["src/shared/ (Schemas & DTOs)"]
    INFRA -.->|implements| DOM
    INFRA --> DB[("PostgreSQL / External API")]
    DOM --> SHARED
```
