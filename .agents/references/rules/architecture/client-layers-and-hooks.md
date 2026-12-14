# Client Architecture & Hook Taxonomy Reference (`ARCH-08` – `ARCH-13`)

เอกสารอธิบายโครงสร้างฝั่ง Client, Dependency Flow และข้อกำหนดของ Hooks ทั้ง 4 ประเภท

---

## `ARCH-08`: โครงสร้างรวมของ `src/client/`

`src/client/`: เลเยอร์ Frontend ยึดหลัก **Zero Props**, Feature-Sliced Cohesion และ Centralized Server-State

- `caches/`: จัดการ Server State, Caching, Invalidation, Toast Feedback ด้วย TanStack Query
- `core/`: Root Shell, Global Providers, Global Error / Not Found Screens, Layout Shells
- `features/`: โครงสร้าง UI/UX แยกตาม Business Domain (รองรับทั้ง Single-screen และ Multi-screen)
- `shared/`: Application Primitives, Router Wrappers และ Read-Only shadcn Primitives
- `styles/`: Global CSS, Tailwind CSS v4, Fonts, Theme Tokens (OKLCH)

### Client Dependency Flow

```mermaid
flowchart TD
    ROUTE["src/routes/** (TanStack Router)"] -->|renders| SCREEN["features/<module>/screens/ หรือ screen.tsx"]
    ROUTE -->|loader| CACHE["src/client/caches/**"]
    SCREEN -->|provides| CTX["features/**/contexts/"]
    SCREEN -->|composes| UI["features/**/components/*.tsx (Zero Props)"]
    SCREEN -->|uses| SHARED_PRIMITIVE["src/client/shared/components/"]
    UI -->|reads & acts| HOOKS["features/**/hooks/"]
    UI -->|uses| SHADCN["shared/shadcn/ & shared/components/"]
    HOOKS -->|consumes| CTX
    HOOKS -->|queries & mutates| CACHE
    CACHE -->|invokes| SF["src/server-functions/**"]
    MOCKS["caches/&lt;module&gt;/mocks/ (*.mock-seed, *.mock-store)"] -->|wrapped by| CACHE
    SHARED["src/shared/schemas/**"] -. "Contract-First" .-> MOCKS
```

---

## `ARCH-09`: Caches (`src/client/caches/`)

ศูนย์กลาง Server State และ Client Mock Adapters ห้าม Component เรียก `src/server-functions/` หรือ `caches/**/mocks/` โดยตรง

- `<module>/queries/*.query.ts`: กำหนด `queryOptions` ระบุ `queryKey` และเรียก `server-functions` (หรือ Mock Store Snapshot ผ่าน `queryFn` + `initialData`)
- `<module>/mutates/*.mutate.ts`: Mutation Hooks จัดการ Optimistic Update, Rollback, Cache Invalidation (`sync*Cache`) และ Toast `meta`
- `<module>/keys.ts`: Query Key Factory สร้าง Cache Keys แบบ Type-safe
- `<module>/mocks/`: ตำแหน่งเดียวสำหรับ Client-Side Mocks ยึดตาม Baseline ของ `queues/`:
  - `<name>.mock-seed.ts`: Readonly seed fixtures / scenario builders (ห้ามมี Mutable State, ห้ามใช้ React/Router/Toast)
  - `<name>.mock-store.ts`: Isolated in-memory state, sync/async snapshot readers และ mutators ที่ตรวจสอบ Input & DTO ผ่าน Zod Schema จาก `src/shared/schemas/**` (ห้าม `mock-store` import จาก `features/**`)
  - `<module>/mutates/reset-*-mock.mutate.ts` (ถ้ามี): Mutation สำหรับ Reset Mock Store ผ่าน QueryClient
- `global.ts`: กำหนด `QueryClient` และดักจับ `mutationCache` เพื่อยิง Sonner Toast อัตโนมัติจาก `meta`
- **หมายเหตุ (TanStack DB)**: กรณีใช้ TanStack DB ให้ใช้ `<module>/actions/*.action.ts` สำหรับขาเข้าและ `<module>/collections/*.collection.ts` สำหรับขาออก

```typescript
// Standard Mock Cache Flow (queues baseline)
// 1. src/client/caches/queues/mocks/queues.mock-seed.ts (readonly fixtures)
// 2. src/client/caches/queues/mocks/queues.mock-store.ts (validates via shared Zod)
export function getQueueBoardSnapshotSync(): QueueBoardResponse { /* ... */ }
export async function createWalkInQueueInStore(input: CreateWalkInQueueInput) {
  const parsed = createWalkInQueueInputSchema.parse(input);
  // mutate in-memory state & return QueueMutationResponse
}

// 3. src/client/caches/queues/queries/get-queue-board.query.ts
export function getQueueBoardQuery() {
  return queryOptions({
    queryKey: queueKeys.board(),
    queryFn: () => getQueueBoardSnapshot(),
    initialData: () => getQueueBoardSnapshotSync(),
  });
}
```

---

## `ARCH-10`: Core (`src/client/core/`)

โครงสร้างรากฐานระดับแอปพลิเคชัน (Global Providers & System Shell)

- `src/client/core/components/*.tsx`: คอมโพเนนต์ที่ใช้ภายใน Core ไม่จำเป็นต้องเข้มงวดเท่า Feature Components และอาจมี props ได้ (หากเลี่ยงได้จะดีกว่า) แต่ต้องไม่ใช่เหตุผลในการย้าย Feature Component ที่อยากใช้ props มาเก็บไว้ที่นี่
- `src/client/core/hooks/*.ts`: Hooks ที่ใช้เฉพาะภายใน Core
- `src/client/core/contexts/*.tsx`: Global Contexts เช่น `app-error.context.tsx`, `app-sidebar-accordion.context.tsx`
- `src/client/core/screens/*.tsx`: หน้าจอกลางระดับ Application Shell เช่น:
  - `app-entry-point.tsx`: Entry Point ที่มี `<Outlet />` ครอบด้วย Providers ระดับบนสุด, Toaster และ Analytics
  - `app-error.screen.tsx`: แสดงหน้า Error ระดับบนสุดหากไม่ได้กำหนดในระดับ routes
  - `app-not-found.screen.tsx`: แสดงหน้า Not Found 404 ระดับบนสุดหากไม่ได้กำหนดในระดับ routes
  - `private.layout.tsx` / `public.layout.tsx` / `layout.tsx`: Layout ระดับบนสุดของกลุ่มเส้นทาง
- `src/client/core/app-root.tsx`: Root HTML Shell (`<html>`, `<head>`, `<body>`), DevTools โดยไม่ใส่ Layout Components (เพื่อให้ Layout ของแต่ละ Route Group จัดการ Shell ของตนเองอย่างอิสระ)

---

## `ARCH-11`: Features (`src/client/features/`)

รวมศูนย์ UI และ Business Interactions ประจำฟีเจอร์ภายใต้กฎ **Zero Props**

- **Screens**:
  - Multi-screen: `screens/*.tsx` เป็น Composition Root ประจำแต่ละหน้าและ Layout (เช่น `layout.screen.tsx`, `home.screen.tsx`, `sign-in.tsx`)
  - Single-screen: ใช้ `src/client/features/<module>/screen.tsx` เพื่อความเรียบง่าย
- **ส่วนประกอบภายในโมดูลฟีเจอร์**:
  - `components/**/*.tsx`: Presentation Components แบบ **Zero Props** เป็น Pure UI ไม่ถือ Logic อ่าน State/Actions ผ่าน Hooks เท่านั้น (แบ่งย่อย เช่น `components/forms/*.tsx`, `components/ui/*.tsx`)
  - `contexts/**/*.tsx`: Compound Context ประจำฟีเจอร์ กระจาย State โดยไม่ใช้ Prop Drilling (ถ้ามี)
  - `hooks/**/*.ts`: Single-Responsibility Hooks (Form, Dialog, Filter, Data, State) เป็นเจ้าของ Logic ทั้งหมด
  - `models/`: Feature View Models และ Type ประจำฟีเจอร์
  - `<view>/` (เช่น `home/`, `dashboard/`): ส่วนประกอบย่อย, Containers และ Hooks ประจำแต่ละมุมมอง

---

## `ARCH-12`: นิยาม Hooks ทั้ง 4 ประเภท

### 1. Context Hooks
ใช้ร่วมกับ Context Provider โดยเขียนรวมในไฟล์ Context Provider ได้เลย และลงท้ายด้วย `Context` เพื่อแยกแยะได้ชัดเจน:

```typescript
export function AuthContextProvider({ children }: { children: ReactNode }) {
  // ...
}

export function useAuthContext() {
  // ...
}
```

### 2. Server State Hooks
Hooks ที่ดึงมาจาก `src/client/caches/` (ทั้ง TanStack Query และ DB) ให้แยกออกมาและห้ามผสมกับ UI State อื่น แต่สามารถรวมฟังก์ชันจาก `src/client/caches/` ที่อยู่ในโดเมนเดียวกันได้:

```typescript
// src/client/caches/users/queries/get-users.query.ts
export function getUsersQuery() { /* ... */ }

// src/client/caches/users/mutates/register-user.mutate.ts
export function useRegisterUserMutation() { /* ... */ }
```

```typescript
// src/client/features/users/hooks/use-users.ts
export function useGetUsers() { /* ... */ }
export function useRegisterUser() { /* ... */ }
```

### 3. Component Hooks
State/Action Hooks ที่ใช้คู่กับ Feature Component โดยเฉพาะ (เช่น Event Handlers หรือ Effects ที่ไม่จำเป็นต้องอยู่ใน Context) ให้ตั้งชื่อตาม Component ที่ใช้งาน และ 1 Hook ควรดูแล Component นั้นแบบ 1:1 ไม่แชร์ข้าม Component:

```typescript
// user-tabs.tsx
export function UserTabs() {
  const { tabs, onSelectTab } = useUserTabs();
  // ...
}

// use-user-tabs.ts
export function useUserTabs() {
  const tabs = [];
  const handleSelectTab = (tab: string) => { /* ... */ };

  return {
    tabs,
    onSelectTab: handleSelectTab,
  };
}
```

### 4. Shared Hooks
**ไม่ใช่** ที่เก็บของที่คิดไม่ออกว่าจะไว้ที่ไหน แต่ใช้เฉพาะเมื่อพบว่า Logic เดียวกันถูกใช้ซ้ำหลายครั้งข้าม Features เท่านั้น โดยเก็บใน `src/client/shared/hooks/**` (เช่น รวม `useUserTabs()` กับ `useProjectTabs()` เป็น `useTabs(params)`):

```typescript
export function useTabs(params: UseTabsParams) {
  return { /* ... */ };
}
```

---

## `ARCH-13`: Shared & Styles (`src/client/shared/`, `src/client/styles/`)

- `src/client/shared/components/`: โครงสร้าง Layout ร่วมและ Wrappers ระดับแอป (เช่น `AppShellRoot`, `AppShellHeader`, `AppShellMain`, `AppShellFooter` ใน `app-shell.tsx`, `app-link.tsx`, `app-card.tsx`, `app-field.tsx`)
- `src/client/shared/hooks/`: Hook กลางที่ใช้ข้าม Feature ได้จริง
- `src/client/shared/helpers/`: ฟังก์ชันช่วยเหลือทั่วไปที่ใช้ได้ทั่วทั้ง Client
- `src/client/shared/shadcn/`: Read-Only UI Primitives จาก shadcn ห้ามดัดแปลงแก้ไขโดยตรง
- `src/client/styles/`: จัดการสไตล์หลักระดับระบบ (`global.css`), Tailwind CSS v4, Variable Fonts และ Theme CSS Variables (OKLCH) เท่านั้น ห้ามเขียน Custom CSS Classes หรือ Custom Design แฝงในเลเยอร์นี้
