# Server Functions RPC Gateway Reference (`ARCH-06` – `ARCH-07`)

เอกสารอธิบายโครงสร้างและ Pipeline มาตรฐานของ `src/server-functions/`

---

## `ARCH-06`: โครงสร้างและ Standard 4-Step Pipeline

`src/server-functions/`: ทำหน้าที่เป็น **Thin Driving Adapter (RPC Gateway)** ทางผ่านเดียวระหว่าง Client กับ Server เพื่อแยก Network/Transport Protocol ออกจาก Core Business Logic

- `middlewares/`: จัดการ Cross-cutting Concerns ระดับ Gateway เช่น Authentication Guard, API Context (`api-context.middleware.ts`), Logging หรือ Rate Limiting ผ่าน TanStack Start Middleware
- `<module>/*.fn.ts`: Server Function Endpoints ประจำแต่ละโมดูล สร้างด้วย `createServerFn` ทำหน้าที่ Validate Input, รัน Middleware และ Dispatch งานไปยัง Use Case หากต้องการความเป็นระเบียบสามารถใช้ CQRS Style ได้ เช่น `<module>/commands/*.fn.ts` สำหรับขาเข้า และ `<module>/queries/*.fn.ts` สำหรับขาออก

ทุก Server Function ต้องปฏิบัติตาม Pipeline 4 ขั้นตอนอย่างเคร่งครัด:

```mermaid
flowchart LR
    REQ["Request"] --> MW["1. Middleware\n(Auth / Context)"]
    MW --> VAL["2. Validator\n(Shared Zod Schema)"]
    VAL --> UC["3. Use Case\n(src/server/composition/)"]
    UC --> RES["4. Response DTO\n(src/shared/schemas/)"]
```

---

## `ARCH-07`: Responsibilities & Invariants

1. **Thin Adapter**: มีหน้าที่เฉพาะประสานงาน (Orchestration) ระดับ Transport ห้ามเขียน Business Logic, State Transition หรือเรียก Database โดยตรง
2. **One Function per File (`*.fn.ts`)**: แยก 1 RPC Endpoint ต่อ 1 ไฟล์ โดยตั้งชื่อสอดคล้องกับ Use Case พร้อมต่อท้ายด้วย `.fn.ts` (เช่น `get-owner-by-id.fn.ts`) และ Export ตัวแปรลงท้ายด้วย `Fn` (เช่น `getOwnerByIdFn`)
3. **Shared Contract Only**: บังคับตรวจสอบ Input Payload ด้วย Schema จาก `src/shared/schemas/**` ผ่าน `.validator()` และระบุ Explicit Return Type เป็น DTO จาก Shared Schema เสมอ
4. **DI Resolution**: ดึง Use Case มาจาก Composition Container (`src/server/composition/**`) เท่านั้น ห้าม `new` Repository หรือ Service ขึ้นมาเอง
