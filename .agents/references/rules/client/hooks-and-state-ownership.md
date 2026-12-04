# Hooks Cohesion & State Ownership Reference (`CLI-06` – `CLI-09`)

เอกสารอธิบายเหตุผลของการแบ่ง Scope ของ Hooks และการแยกเจ้าของ Feedback ระหว่าง Server State กับ Local UI State

---

## `CLI-06`: 1 Hook ต่อ 1 Cohesive Responsibility (ห้าม God Hook)

- **แนวทางปฏิบัติ**: ให้ 1 Hook รับผิดชอบ 1 cohesive scope of work เช่น form, dialog, pagination หรือ mutation ห้ามทำ God Hook ที่รวม query, mutation, form, dialog, navigation และ UI state ไว้ด้วยกัน
- **เหตุผล (WHY)**: ยึดหลัก Single Responsibility Principle (SRP) ทำให้แต่ละ Hook มีขนาดกะทัดรัด แยกการ Re-render ชัดเจน ทดสอบง่าย และแก้ไขส่วนใดส่วนหนึ่งได้โดยไม่เสี่ยงทำลายส่วนอื่น

---

## `CLI-07`: เป้าหมายคือ Cohesion ไม่ใช่การแตกเป็น Micro Hook อย่างไร้ขอบเขต

- **แนวทางปฏิบัติ**: แยก Hook ตาม responsibility ที่มีความหมาย ห้ามแก้ God Hook ด้วยการแตกทุก state หรือ callback เป็น Micro Hook โดยไม่มี semantic boundary
- **เหตุผล (WHY)**: เพื่อป้องกันปัญหา Fragmentation ที่ทำให้การติดตาม State Flow ซับซ้อนเกินจำเป็น โค้ดที่ทำงานร่วมกันและเปลี่ยนแปลงพร้อมกันในบริบทเดียวกันควรอยู่ด้วยกัน (High Cohesion)

---

## `CLI-08`: Server-State Feedback & Toast เป็นหน้าที่ของ `src/client/caches/**`

- **แนวทางปฏิบัติ**: ให้ Server-State Toast และ Mutation Feedback อยู่ใน `src/client/caches/**` ห้ามใส่ Toast ของ create/update/delete หรือ server mutation กระจายใน Screen และ Component
- **เหตุผล (WHY)**: รวมศูนย์การจัดการ Feedback ของ Server State ไว้ที่เดียว เพื่อความสม่ำเสมอของ UX และป้องกันการยิง Toast ซ้ำซ้อนเมื่อมีหลาย Component เรียกใช้ Mutation เดียวกัน

---

## `CLI-09`: Local UI Feedback ต้องจบใน Feature/Shared Hook

- **แนวทางปฏิบัติ**: Local UI Feedback ที่ไม่เกี่ยวกับ server-state ให้จัดการใน Feature Hook (หรือ Shared Hook เช่น `use-clipboard-copy.ts`) ที่รับผิดชอบ behavior นั้น ห้ามบังคับ interaction เช่น copy-to-clipboard ให้ผ่าน `caches/`
- **เหตุผล (WHY)**: แยกขอบเขตหน้าที่อย่างชัดเจน `caches/` มีหน้าที่จัดการ Network I/O และ Server Cache Invalidation ส่วน Client-only Interaction ต้องจบในระดับ Feature เพื่อไม่ให้ Cache Layer บวมและผิดวัตถุประสงค์
