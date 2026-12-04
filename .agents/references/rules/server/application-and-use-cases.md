# Application Layer & Use Cases Reference (`SRV-08` – `SRV-12`)

เอกสารอธิบายเหตุผลและแนวทางการออกแบบ Use Cases, Mappers และ Unit of Work ใน `src/server/application/`

---

## `SRV-08`: 1 ไฟล์ต่อ 1 Use Case (Single Responsibility)

- **แนวทางปฏิบัติ**: ออกแบบ Use Case เป็น **1 ไฟล์ต่อ 1 Use Case** เช่น `<action>-<entity>.use-case.ts` โดยมีคลาสเดี่ยวและเมธอด `execute(...)` พร้อม Explicit Return Type ห้ามรวม CRUD ทั้งหมดเป็น Monolithic Service หรือคลาสพหูพจน์ เช่น `<domain>s.use-cases.ts` หรือ `<Domain>UseCases`
- **เหตุผล (WHY)**: แยก Use Case อย่างอิสระช่วยให้โค้ดอ่านง่าย ทดสอบสะดวก ไม่เกิด merge conflict และตัดผลกระทบข้ามฟีเจอร์เมื่อมีการแก้ไข

---

## `SRV-09`: Input Contract ชัดเจนและปลอดภัย

- **แนวทางปฏิบัติ**: นิยาม Interface หรือ Type สำหรับ Input DTO ประจำแต่ละ Use Case เช่น `Create<Domain>Input`, `Update<Domain>Input` ห้ามส่ง parameters เป็น positional arguments กระจัดกระจายหลายตัวเข้าไปใน Use Case
- **เหตุผล (WHY)**: Input Object รองรับการขยายตัวในอนาคตได้โดยไม่ทำลาย signature เดิม และช่วยให้การส่งข้อมูลเข้ามีความหมายชัดเจน

---

## `SRV-10`: Use Case เป็นเพียง Orchestrator

- **แนวทางปฏิบัติ**: ให้ Use Case ทำหน้าที่ควบคุม Workflow เท่านั้น: ดึง Entity ผ่าน Repository → สั่ง Entity รัน Domain Method → บันทึก Entity ผ่าน Repository → แปลง Entity เป็น DTO ผ่าน Mapper ห้ามใส่ Business Logic, กฎการคำนวณ, Invariant Validation หรือเขียน SQL/Drizzle ORM ใน Use Case
- **เหตุผล (WHY)**: ป้องกันไม่ให้ Business Logic รั่วไหลออกจาก Domain และรักษาให้ Use Case เป็นเพียงผู้ประสานงานระหว่าง Domain กับ Infrastructure

---

## `SRV-11`: มาตรฐาน Data Mapper และป้องกัน Domain รั่วไหล

- **แนวทางปฏิบัติ**: จัดโครงสร้าง Mapper ใน `src/server/application/mappers/` เป็น Class พร้อม Static Method เช่น `OwnerMapper.toDto(owner)` และนำเข้าผ่าน path alias `#/server/application/mappers/...` ห้ามส่ง Domain Entity ข้าม Application Layer ออกไปยัง Gateway หรือ Presentation โดยตรง ห้ามใช้ Standalone Function หรือ Relative Import ข้ามเลเยอร์สำหรับ Mapper
- **เหตุผล (WHY)**: DTO ทำหน้าที่เป็น Anti-Corruption Layer ป้องกันไม่ให้โครงสร้างภายในของ Domain ผูกติดกับ API Contract ภายนอก

---

## `SRV-12`: Consistency Boundary และ Atomic Multi-Entity Operations

- **แนวทางปฏิบัติ**: เมื่อ Use Case จำเป็นต้องบันทึกข้อมูลข้ามหลาย Aggregate หรือหลายตารางพร้อมกัน ต้องควบคุมผ่าน `IUnitOfWork.withTransaction(...)` จาก Domain Common Abstraction ห้ามเปิด Transaction ตรงๆ ผ่าน Database Driver หรือ Drizzle Client ภายใน Use Case
- **เหตุผล (WHY)**: ควบคุม ACID Transaction ภายใต้ Abstraction ทำให้ Application Layer ยังคงเป็นอิสระจากเทคโนโลยี Database
