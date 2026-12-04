# Composition, RPC Gateway & Config Reference (`SRV-17` – `SRV-19`)

เอกสารอธิบายเหตุผลของ Pure Manual DI, Gateway Adapter และ Fail-fast Environment Configuration

---

## `SRV-17`: Pure Manual Dependency Injection ใน `src/server/composition/`

- **แนวทางปฏิบัติ**: จัดการ Dependency Injection ผ่าน Composition Roots:
  - สร้าง Repository และ Unit of Work Singletons ใน `src/server/composition/repositories.ts`
  - ประกอบ Use Cases ประจำแต่ละโมดูลใน `src/server/composition/<module>.container.ts`
  - รวม Re-export Use Cases ที่พร้อมใช้งานใน `src/server/composition/container.ts`
  - ห้าม Use Case หรือ Service สั่ง `new ConcreteRepository()` หรือเข้าถึง `db` ด้วยตัวเองภายในคลาส และห้ามใช้ Heavy DI Framework หรือ Reflection
- **เหตุผล (WHY)**: Pure Manual DI ทำให้ Dependency Graph ตรวจสอบได้ง่ายผ่าน Type System รันเร็ว และสามารถแทนที่ Repository ด้วย Mock/Stub ใน Unit Test ได้ทันที

---

## `SRV-18`: Server Functions เป็น Thin Driving Adapter

- **แนวทางปฏิบัติ**: ออกแบบ `src/server-functions/` ตาม Pipeline ใน `ARCH-06` และ `ARCH-07` ได้แก่ Middleware (`requireAuth` / context) → Validate Input ด้วย Shared Zod Schema (`src/shared/schemas/`) → เรียก `execute()` ของ Use Case จาก Composition Container → คืนค่า DTO ห้ามเขียน Business Logic, Data Transformation ที่ซับซ้อน หรือคำสั่ง Database ภายใน Server Functions
- **เหตุผล (WHY)**: Server Functions คือ Driving Adapter (ทางเข้าของ RPC) การไม่ใส่ Business Logic ช่วยให้เปลี่ยนหรือเพิ่มช่องทางเรียก (เช่น REST/GraphQL/CLI) ในอนาคตได้โดยไม่ต้องแตะโค้ดธุรกิจ

---

## `SRV-19`: Fail-Fast Environment Configuration

- **แนวทางปฏิบัติ**: ตรวจสอบ Environment Variables ทั้งหมดของเซิร์ฟเวอร์ผ่าน Zod Schema ใน `src/server/config/env.ts` ตอนเริ่มต้นระบบ พร้อม Fail-fast หากค่าที่จำเป็นไม่ครบถ้วน ห้ามเข้าถึง `process.env` โดยตรงแบบกระจายตัวในเลเยอร์ Domain, Application หรือ Infrastructure
- **เหตุผล (WHY)**: การดักจับ Config Error ตั้งแต่จุดเริ่มต้นช่วยป้องกันไม่ให้ระบบล้มเหลวแบบไม่ทราบสาเหตุระหว่างประมวลผลคำขอจริง
