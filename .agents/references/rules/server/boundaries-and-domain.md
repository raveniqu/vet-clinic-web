# Server Boundaries & Tactical DDD Reference (`SRV-01` – `SRV-07`)

เอกสารอธิบายเหตุผลของกฎ Architectural Boundaries ฝั่งเซิร์ฟเวอร์ และ Tactical DDD ใน Domain Layer (`src/server/domain/`)

---

## `SRV-01`: รักษา Dependency Rule (Inward-only)

- **แนวทางปฏิบัติ**: ทิศทางการพึ่งพาต้องไหลเข้าสู่ศูนย์กลางเสมอ: `Infrastructure → Application → Domain` ห้าม `src/server/domain/` นำเข้าโค้ดจาก `src/server/application/`, `src/server/infrastructure/`, `src/server/composition/`, `src/server-functions/` หรือ library ภายนอก ยกเว้น `src/shared/**` (หรือ `#/shared/**`)
- **เหตุผล (WHY)**: Domain คือแกนกลางของระบบที่ต้องบริสุทธิ์ (Pure Domain) ไม่ผูกติดกับ Framework, Database ORM หรือเทคโนโลยีภายนอก เพื่อให้ทดสอบง่ายและคงทนต่อการเปลี่ยนแปลง

---

## `SRV-02`: รักษา Server Boundary จากภายนอก

- **แนวทางปฏิบัติ**: ใช้ `src/server-functions/` เป็น Gateway เดียวสำหรับเข้าถึง `src/server/` จากภายนอก ห้าม `src/routes/`, `src/client/`, `hooks/`, `components/` หรือ `caches/` เรียกโค้ดใน `src/server/` โดยตรง
- **เหตุผล (WHY)**: ป้องกัน Coupling ข้ามฝั่ง และรักษาขอบเขต Client/Server ให้สื่อสารผ่าน RPC Gateway ที่มี Middleware ควบคุมอย่างเคร่งครัด

---

## `SRV-03`: Ownership ของการเรียก Server Functions

- **แนวทางปฏิบัติ**: อนุญาตให้ Route `beforeLoad`, `loader` และ `src/client/caches/**` เรียก `src/server-functions/` เท่านั้น ห้าม Screen, Component หรือ Feature Hook เรียก `src/server-functions/` โดยตรง
- **เหตุผล (WHY)**: รวมศูนย์การจัดการ Network I/O, Cache Invalidation และ Loading/Error State ไว้ที่ Route และ TanStack Query Caches เท่านั้น

---

## `SRV-04`: ปกป้อง Business Invariants และห้าม Anemic Domain Model

- **แนวทางปฏิบัติ**: ห่อหุ้ม State ภายใน Entity/Aggregate Root ด้วย `private` หรือ `protected` properties พร้อมเปิดอ่านผ่าน readonly getter และเปลี่ยนแปลงสถานะผ่าน Domain Methods เท่านั้น (เช่น `user.updateProfile(name, avatarUrl)`) ห้ามสร้าง Public Setters หรือทำ Anemic Model ที่มีแต่ data fields แล้วนำ Business Rules ไปกระจายไว้ใน Service/Use Case
- **เหตุผล (WHY)**: Aggregate Root มีหน้าที่เป็นผู้พิทักษ์ความถูกต้องของข้อมูล (Consistency Boundary) กฎทางธุรกิจและ Invariants ต้องถูกตรวจสอบภายใน Entity เสมอ

---

## `SRV-05`: แยกการสร้าง Aggregate ใหม่ ออกจากการคืนสภาพ (Reconstitution)

- **แนวทางปฏิบัติ**: สร้าง Aggregate Root ตัวใหม่ผ่าน Static Factory Method เช่น `Entity.create(...)` เพื่อกำหนดค่าเริ่มต้น (UUID, Default Status, Timestamps) และตรวจ Invariants ส่วนการคืนสภาพ Entity ที่มีอยู่แล้วจาก DB/API ให้ทำผ่าน `constructor` หรือ static `reconstitute(...)` ภายใน Repository เท่านั้น ห้าม Use Case หรือเลเยอร์อื่นเรียก `new Entity(...)` แล้วประกอบ field ภายในเองโดยตรง
- **เหตุผล (WHY)**: การสร้าง Entity ใหม่มี Invariants และ Lifecycle ต่างจากการโหลดข้อมูลประวัติที่มีอยู่แล้ว การใช้ Factory Method ช่วยให้ Lifecycle ของ Entity ชัดเจนและปลอดภัย

---

## `SRV-06`: รักษาความบริสุทธิ์ของ Repository Interface ใน Domain

- **แนวทางปฏิบัติ**: นิยาม Repository Interface ไว้ใน `src/server/domain/<module>/<entity>.interface.ts` (หรือ `interfaces/`) โดยเมธอดต้องรับและคืนค่าเฉพาะ Domain Entity หรือ Primitives เท่านั้น (เช่น `findById(id: string): Promise<Owner | null>`) ห้ามอ้างอิง Database Tables, Drizzle Row Models, SQL Types หรือ DTO
- **เหตุผล (WHY)**: Domain ต้องเป็นผู้ออกแบบ Contract ว่าต้องการข้อมูลอะไร ส่วน Infrastructure มีหน้าที่ทำตามสัญญา (Dependency Inversion Principle)

---

## `SRV-07`: จัดการ Domain Errors โดยไม่ผูกติดกับ Transport Protocol

- **แนวทางปฏิบัติ**: สร้าง Custom Domain Errors โดยสืบทอดจาก `DomainError` ใน `src/server/domain/common/errors.ts` (เช่น `UserNotFoundError`, `InvalidOperationError`) ห้ามผูก Domain Error เข้ากับ HTTP Status Codes (เช่น `404`, `500`), RPC Protocol หรือ UI Presentation
- **เหตุผล (WHY)**: ข้อผิดพลาดใน Domain สะท้อนถึงการละเมิดกฎทางธุรกิจ ไม่ใช่สถานะของโปรโตคอลเครือข่าย
