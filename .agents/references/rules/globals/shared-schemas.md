# Shared Schemas Reference (`SCHEMA-01` – `SCHEMA-04`)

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
