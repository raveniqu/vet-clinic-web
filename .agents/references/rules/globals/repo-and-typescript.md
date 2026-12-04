# Global Repository & TypeScript Rules Reference (`GLOB-01` – `GLOB-11`)

เอกสารอธิบายเหตุผลและแนวทางปฏิบัติของกฎระดับ Global ทั้งหมดในโปรเจกต์

---

## `GLOB-01`: เข้าใจสถาปัตยกรรมก่อนลงมือเขียนโค้ด

- **แนวทางปฏิบัติ**: ศึกษาโครงสร้างโฟลเดอร์, Dependency Flow และ Pattern ที่มีอยู่ใน Repository ก่อนแก้ไขหรือสร้างไฟล์ใหม่เสมอ ห้ามเริ่มเขียนตาม Feature Request ทันทีโดยยังไม่ตรวจระบบเดิม
- **เหตุผล (WHY)**: เพื่อให้โค้ดใหม่สอดคล้องกับระบบเดิม ไม่สร้าง Dependency ผิดทิศทาง หรือเพิ่ม Technical Debt โดยไม่จำเป็น

---

## `GLOB-02`: ขอบเขต Relative Import และ Path Alias (`#/`)

- **แนวทางปฏิบัติ**: ใช้ Relative Import ได้เฉพาะ `./` และ `../` หากลึกกว่านั้น (เช่น `../../` ขึ้นไป) ต้องใช้ Path Alias `#/` (ซึ่ง map ไปยัง `./src/*` ตาม `tsconfig.json`)
- **เหตุผล (WHY)**: เพื่อไม่ให้ไฟล์ผูกติดกับความลึกของ Directory (Directory Depth) และลดผลกระทบเวลาต้องย้ายหรือ Refactor ตำแหน่งไฟล์

---

## `GLOB-03`: แยก `import type` ออกจาก Runtime Import

- **แนวทางปฏิบัติ**: แยก `import type { ... }` ออกจาก Runtime Import อย่างชัดเจน ห้ามผสม Type และ Value ใน `import` เดียวกัน
- **เหตุผล (WHY)**: เพื่อให้ Type-only Dependency และ Runtime Dependency ชัดเจน และสอดคล้องกับการตั้งค่า `verbatimModuleSyntax: true` ของ TypeScript

---

## `GLOB-04`: ใช้ Named Import เฉพาะสิ่งที่ใช้งานจริง

- **แนวทางปฏิบัติ**: ระบุ Named Import แบบเจาะจง เช่น `import { useMemo } from "react"` ห้ามใช้ Wildcard Import เช่น `import * as React from "react"`
- **เหตุผล (WHY)**: เพื่อให้ Dependency ของแต่ละไฟล์ชัดเจน (Explicit) และไม่สร้าง Namespace Object ที่ไม่จำเป็น

---

## `GLOB-05`: ห้ามสร้างหรือขยาย Barrel File

- **แนวทางปฏิบัติ**: Import จาก Source File โดยตรงเสมอ ห้ามสร้างไฟล์ `index.ts` หรือขยาย Barrel ที่มีหน้าที่เพียง Re-export Symbol จากหลายไฟล์
- **เหตุผล (WHY)**: Barrel File ซ่อน Dependency ที่แท้จริง เพิ่มโอกาสเกิด Circular Dependency ทำให้ Tree-shaking ยากขึ้น และไล่ตาม Symbol ต้นทางได้ลำบาก

---

## `GLOB-06`: รักษาขอบเขตงานให้แคบ (Narrow Scope)

- **แนวทางปฏิบัติ**: ปฏิบัติตามกฎกับโค้ดใหม่และโค้ดส่วนที่กำลังแก้ไขเป็นหลัก ห้ามไล่ Refactor Existing Violation ในไฟล์อื่นที่ไม่เกี่ยวข้องกับงานปัจจุบัน
- **เหตุผล (WHY)**: เพื่อลด Blast Radius, ความเสี่ยงต่อ Regression และปัญหา Scope Creep

---

## `GLOB-07`: ตรวจสอบ Abstraction เดิมก่อนสร้างใหม่

- **แนวทางปฏิบัติ**: ก่อนสร้าง Hook, Cache, Wrapper, Helper หรือ Abstraction ใหม่ ให้ค้นหาของเดิมใน Repository ก่อนเสมอ (เช่น `src/client/shared/hooks/`, `src/client/shared/components/`)
- **เหตุผล (WHY)**: เพื่อป้องกันไม่ให้เกิดหลาย Abstraction สำหรับแก้ปัญหาเดียวกัน เพียงเพราะสร้างใหม่ง่ายกว่าอ่านของเดิม

---

## `GLOB-08`: แก้ Type Error ที่ต้นเหตุ (ห้าม `any` หรือ Unsafe Cast)

- **แนวทางปฏิบัติ**: แก้ปัญหา Type Error และ Architecture Conflict ที่ต้นเหตุโดยรักษา Type Safety เสมอ ห้ามใช้ `any`, `as unknown as ...`, Duplicated Type หรือการข้าม Layer เพื่อให้ Build ผ่าน
- **เหตุผล (WHY)**: Type Error มักสะท้อนว่า Data Contract หรือทิศทาง Dependency ผิดพลาด การปิดบัง Error ด้วย `any` หรือ Unsafe Cast เป็นเพียงการย้ายปัญหาไปพังตอน Runtime

---

## `GLOB-09`: หยุดและรายงานเมื่อ Requirement ดูขัดกับ Architecture

- **แนวทางปฏิบัติ**: Architectural Boundary เป็น Invariant ของโปรเจกต์ ไม่ใช่แค่ Preference หาก Requirement ดูเหมือนต้องละเมิด Architecture ให้หยุด อธิบาย Conflict ให้ผู้ใช้ทราบ และเสนอทางเลือกที่สอดคล้องกับกฎ
- **เหตุผล (WHY)**: การรักษา Boundary ให้มั่นคงสำคัญกว่าการฝืนทำให้เสร็จไว

---

## `GLOB-10`: ยึดหลัก "Never bypass an architectural boundary for convenience."

- **แนวทางปฏิบัติ**: เป้าหมายคือทำ Requirement ให้สำเร็จภายใต้ Architecture ไม่ใช่ทำลาย Architecture เพื่อให้ Requirement สำเร็จ ห้ามเลือกทางลัดที่แลกมาด้วย Dependency ผิดทิศทาง, Hidden Responsibility หรือ Coupling ที่สูงขึ้น
- **เหตุผล (WHY)**: ป้องกันการเสื่อมสภาพของโครงสร้างระบบในระยะยาว

---

## `GLOB-11`: ใช้ `bun` เป็น Package Manager และ Runtime เพียงหนึ่งเดียว

- **แนวทางปฏิบัติ**: ใช้คำสั่งผ่าน `bun` เท่านั้น (`bun install`, `bun run <script>`, `bun x <pkg>`, `bun <file>`) ห้ามใช้ `pnpm`, `npm`, `yarn`, `npx` หรือ `node` โดยเด็ดขาด
- **เหตุผล (WHY)**: โปรเจกต์นี้ผูกกับ Bun ecosystem ผ่าน `bun.lock` อย่างสมบูรณ์ การใช้ Package Manager หรือ Runtime อื่นจะทำให้ `node_modules` พังและเกิดความขัดแย้งกับ `bun.lock` ทันที
