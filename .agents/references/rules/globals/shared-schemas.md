# Shared Schemas Reference (`SCHEMA-01` – `SCHEMA-07`)

เอกสารอธิบายเหตุผลและแนวทางจัดการ Data Contract กลางระหว่าง Client และ Server ใน `src/shared/schemas/**`

---

## `SCHEMA-01`: `src/shared/schemas/**` คือ Source of Truth กลาง

- **แนวทางปฏิบัติ**: ก่อนสร้างหรือแก้ไข DTO, Payload, Response, Params หรือข้อมูลที่ใช้ร่วมกันระหว่าง `src/server/` และ `src/client/` ต้องตรวจสอบ `src/shared/schemas/**` ก่อนเสมอ ห้ามนิยาม Type หรือ Shape ของข้อมูลเดียวกันแยกกันสองฝั่ง
- **เหตุผล (WHY)**: เพื่อให้ทั้ง Server และ Client ใช้ความหมายและ Data Contract เดียวกัน ลดปัญหา Schema Drift และป้องกันกรณีที่ชื่อเหมือนกันแต่ Field หรือ Semantics ไม่ตรงกัน

---

## `SCHEMA-02`: Shared Contract ต้องเริ่มจาก Zod Schema เสมอ

- **แนวทางปฏิบัติ**: สร้าง Zod Schema ใน `src/shared/schemas/**` แล้ว derive Type ออกมาจาก Schema ด้วย `z.infer<typeof CustomerSchema>` ห้ามสร้าง `interface` หรือ `type` สำหรับ Shared DTO แยกต่างหากแล้วดูแลทั้งสองชุดด้วยมือ
- **เหตุผล (WHY)**: เพื่อให้ Runtime Validation และ TypeScript Compile-time Type มาจาก Source of Truth เดียวกันโดยสมบูรณ์

---

## `SCHEMA-03`: Server และ Client ต้อง Consume Contract จากที่เดียวกัน

- **แนวทางปฏิบัติ**: ให้ `src/server/`, `src/server-functions/`, `src/client/caches/` และ Features ที่เกี่ยวข้อง Import Schema หรือ Inferred Type จาก `src/shared/schemas/**` โดยตรง ห้ามคัดลอก สร้างซ้ำ หรือสร้าง Local DTO ที่มีความหมายเดียวกับ Shared Schema
- **เหตุผล (WHY)**: การใช้ Contract เดียวกันทำให้เมื่อมีการเปลี่ยน Field หรือ Validation Rule ผลกระทบจะถูกตรวจสอบผ่าน Type System ได้ทันทีทั้งระบบ

---

## `SCHEMA-04`: แชร์เฉพาะข้อมูลที่ข้าม Application Boundary เท่านั้น

- **แนวทางปฏิบัติ**: เก็บเฉพาะ DTO, Request, Response, Params และข้อมูลที่มีความหมายร่วมกันระหว่าง Server กับ Client ไว้ใน `src/shared/schemas/**` ห้ามย้าย Server Internal Model, Database Model หรือ Client-only UI State เข้ามาในชั้นนี้เพียงเพื่อ Reuse
- **เหตุผล (WHY)**: `src/shared/schemas/**` ต้องทำหน้าที่เป็น Contract Layer ไม่ใช่ที่รวม Type ทุกอย่างของระบบ การแชร์เฉพาะสิ่งที่ข้าม Boundary ช่วยป้องกัน Coupling ระหว่าง Implementation ภายในของแต่ละฝั่ง

---

## `SCHEMA-05`: โครงสร้างโฟลเดอร์ 3 ไฟล์บังคับสำหรับทุก Domain Module (`enums` / `inputs` / `responses`)

- **แนวทางปฏิบัติ**: ทุก Business Domain Module ต้องจัดเก็บใน `src/shared/schemas/<plural-module>/` และสร้างครบ **ทั้ง 3 ไฟล์** ด้วยชื่อเอกพจน์ (Singular Prefix):
  - `<singular>-enums.schema.ts`: Enum tuples, Regex patterns, Max-length constants และ Primitive identifiers
  - `<singular>-inputs.schema.ts`: Request payloads, Search query params, Form-to-API input contracts
  - `<singular>-responses.schema.ts`: Entity summaries, Detail/List item DTOs, Paginated/Mutation response contracts
  - กรณีที่บางเลเยอร์ยังไม่มี Schema ณ ปัจจุบัน ให้สร้างไฟล์จองพื้นที่ไว้ด้วย `export {};` พร้อมคอมเมนต์สั้นๆ เพื่อให้โครงสร้างสม่ำเสมอทุกโมดูล
  - ระดับ Root `src/shared/schemas/*.schema.ts` สงวนไว้เฉพาะ **Cross-Cutting Infrastructure Primitives** (เช่น `pagination.schema.ts`) และ Snapshot Legacy ที่ยังไม่ Migrate (`appointments-old.schema.ts`) เท่านั้น
- **เหตุผล (WHY)**: โครงสร้างที่คาดเดาได้ 100% ทำให้ทีมค้นหาไฟล์เจอทันที ไม่ปน Input/Response ไว้ในไฟล์เดียวขนาดใหญ่ และรองรับการขยาย Schema ในอนาคตโดยไม่ต้องปรับเปลี่ยน Path ภายหลัง

```text
// Good
src/shared/schemas/
├── pagination.schema.ts              // Cross-cutting utility
├── queues/
│   ├── queue-enums.schema.ts
│   ├── queue-inputs.schema.ts
│   └── queue-responses.schema.ts
└── encounters/
    ├── encounter-enums.schema.ts
    ├── encounter-inputs.schema.ts     // export {}; // Reserved per SCHEMA-05
    └── encounter-responses.schema.ts  // export {}; // Reserved per SCHEMA-05

// Bad
src/shared/schemas/
├── queues.schema.ts                  // รวม enums/inputs/responses ไว้ไฟล์เดียว
└── queues/
    └── index.ts                      // ห้ามสร้าง Barrel file (GLOB-05)
```

---

## `SCHEMA-06`: ทิศทาง Import ทางเดียวและ Contract-First สำหรับ Mock Features

- **แนวทางปฏิบัติ**:
  - ภายในโฟลเดอร์โมดูลเดียวกันให้ import แบบ **ทางเดียวลงล่างเท่านั้น**: `*-enums.schema.ts` -> `*-inputs.schema.ts` -> `*-responses.schema.ts` ห้าม `enums` หรือ `inputs` ไป import จาก `responses` และห้ามสร้าง `index.ts` re-export barrel (`GLOB-05`)
  - สำหรับฟีเจอร์ที่ยังใช้ Client Mock Store ก่อนต่อ Backend API (เช่น `queues`, `pet-vaccine-book`, `pet-allergy-records`) ให้นิยาม Zod DTO และ Input Schemas ไว้ใน `src/shared/schemas/<plural-module>/` ตั้งแต่วันแรกแบบ **Contract-First** แล้วให้ `caches/<module>/mocks/` import ไปตรวจสอบข้อมูลจริง
- **เหตุผล (WHY)**: ป้องกัน Circular Dependency ภายใน Domain Schema และทำให้ Mock Data ฝั่ง Frontend ยืนยัน Type/Shape ตรงตาม Contract เดียวกันกับที่จะส่งขึ้น Server จริงในอนาคต

---

## `SCHEMA-07`: Reuse Schema ข้ามโมดูลจากไฟล์ต้นทางโดยตรง (ห้าม Duplicate)

- **แนวทางปฏิบัติ**: หากโมดูลหนึ่งต้องการใช้ Enum, Code Regex หรือ Nested DTO ของอีกโมดูล ให้ import จากไฟล์เฉพาะของโมดูลนั้นโดยตรง (เช่น `import { ownerIndividualPrefixSchema } from "#/shared/schemas/owners/owner-enums.schema"`) ห้ามเขียน Regex, Tuple หรือ Object Schema ซ้ำข้ามโดเมน
- **เหตุผล (WHY)**: ป้องกัน Validation Drift เมื่อข้อกำหนดหลักเปลี่ยน (เช่น ความยาวรหัสลูกค้าหรือสถานะนัดหมาย) จะซิงค์ถึงทุกโมดูลที่พึ่งพาทันที
