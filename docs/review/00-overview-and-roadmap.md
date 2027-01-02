# 00 — ภาพรวมการพัฒนา Domain 02 (Appointment Management) และแผนการส่งมอบสำหรับคลินิกหมอคนเดียว

> [!NOTE]
> **อัปเดตล่าสุด (ถอดระบบ Queue):** ระบบยกเลิกหน้า `/queues`, ตาราง `appointment.queue_entries`, บัตรคิว `Q-xxx` และสถานะ `CHECKED_IN` แล้ว โดยรวม Flow เข้าหน้า `/appointments` (ปุ่ม "นัดหมายวันนี้" และ Split Button "สร้างนัดหมายใหม่ ▾" → Walk-in / รับเคสฉุกเฉินด่วน) และใช้ 4 ขั้นตอน `จองนัด → ยืนยันนัด → เข้าตรวจ → ปิดเคส` เชื่อมตรงกับ `Encounter` ดูสเปกล่าสุดที่ [02.Appointment_Management.md](../BusinessDomain/02.Appointment_Management.md) และ [02.appointment.md](../Database/02.appointment.md)

> **วัตถุประสงค์:** เอกสารแม่บทสำหรับการทบทวนขอบเขต การแยกโดเมนบนหน้าจอ `/appointments` และการจัดลำดับการพัฒนา Backend API **Domain 02 (Appointment Management)** ต่อจาก **Domain 01 (Owners & Pets)** ในบริบท **คลินิกเจ้าของคนเดียวและสัตวแพทย์คนเดียว (Solo-Vet / Mode 1)** โดยใช้ตอบคำถามเชิงเทคนิคและป้องกันการตัดขอบเขตสำคัญออกผิดจุดระหว่างคุยกับทีม Backend
>
> **อ้างอิงเอกสารต้นทาง:**
> - ข้อกำหนดธุรกิจ: [`02.Appointment_Management.md`](../BusinessDomain/02.Appointment_Management.md)
> - โครงสร้างฐานข้อมูล: [`02.appointment.md`](../Database/02.appointment.md)
> - เส้นทางผู้ใช้งาน: [`00-master-journey-map.md`](../UserJourneys/00-master-journey-map.md), [`01-personas-and-roles.md`](../UserJourneys/01-personas-and-roles.md) และ `J-01`, `J-03`, `J-05`–`J-10`, `J-12`
> - มาตรฐาน Backend API (จาก Domain 01): `vet-clinic-server` OpenAPI 3.1.0 (`REST /api/v1/*`, `snake_case`, `session_id` cookie, `error_message` JSON, `uow.run`)

---

## 1. สารบัญชุดเอกสาร `docs/review/`

| ลำดับ | เอกสาร | กลุ่มเป้าหมายหลัก | สถานะ | เนื้อหาสำคัญ |
| :--- | :--- | :--- | :---: | :--- |
| **00** | **[`00-overview-and-roadmap.md`](./00-overview-and-roadmap.md)** | Product / Tech Lead / Backend | Active | *(ฉบับนี้)* ภาพรวมปัญหา, Decision Log 8 ข้อ, และลำดับพัฒนา **Step 0 → Phase 1 → Phase 2 → Phase 3** |
| **01** | **[`01-cross-domain-boundary-map.md`](./01-cross-domain-boundary-map.md)** | Product / Backend / Frontend | Reference | แยกส่วนประกอบหน้า `/appointments` ออกเป็น 5 โดเมน + **คู่มือตอบคำถาม Backend ("คืออะไร / ทำไมต้องมี / ลบได้ไหม")** |
| **02** | **[`02-ui-and-schema-gap-analysis.md`](./02-ui-and-schema-gap-analysis.md)** | Backend / Frontend / QA | Updated (`2026-12-15`) | วิเคราะห์ความครบถ้วนแยก **Queue Mode vs Appointment Mode** พร้อม Mark สถานะงาน Frontend ที่ทำแล้ว vs รอ Backend |
| **03** | **[`03-backend-api-and-usecase-spec.md`](./03-backend-api-and-usecase-spec.md)** | Backend Team (หลัก) | `[ ] WAIT BACKEND` | สเปก DB Diff, Seed Prerequisites, แค็ตตาล็อก Use Cases (`UC-PRE-*`, `UC-Q*`, `UC-A*`, `UC-R*`) พร้อม REST Endpoints, กฎ Business Rules และ D03/D05 Contracts |
| **04** | **[`04-frontend-alignment-and-solo-vet-plan.md`](./04-frontend-alignment-and-solo-vet-plan.md)** | Frontend & Backend Sync | `[x] DONE (UI/Schema)`<br>`[ ] WAIT BACKEND (Cutover)` | รายการแก้บั๊ก/Schema/Solo-Vet UX ที่ Frontend **ทำเสร็จแล้ว 100%** และเช็กลิสต์เชื่อม Server Functions เมื่อ Backend พร้อม |

> **สรุปความคืบหน้าฝั่ง Frontend (อัปเดต `2026-12-15`):** งานเตรียมความพร้อมฝั่ง Frontend (`src/shared/` + `src/client/` — หมวด 1 และหมวด 2 ใน [`04-frontend-alignment-and-solo-vet-plan.md`](./04-frontend-alignment-and-solo-vet-plan.md)) **เสร็จสมบูรณ์ 100% (`[x] DONE`)** และผ่านการตรวจ `bun run typecheck`, `bun run check` และ `bun run build` แล้ว ขณะนี้อยู่ในสถานะ **`[ ] WAIT BACKEND`** เพื่อสร้าง `src/server/` และ `src/server-functions/` ตาม OpenAPI Spec ของ Step 0 → Phase 3

---

## 2. จุดที่หน้า `/appointments` อาจทำให้เกิดความสับสน

หน้าจอ `/appointments` ใน `src/client/features/appointments/` ถูกออกแบบเป็น **Workspace หน้างานแบบครบวงจร** (271 ไฟล์) ทำให้บนหน้าจอเดียวกันมีการแสดงผลและสั่งงานข้อมูลของ **5 โดเมนพร้อมกัน**:

```mermaid
flowchart TB
    UI["หน้า /appointments (2 โหมด: Queue + Appointment)"]

    D01["Domain 01: Owner & Pet<br/>(Backend เสร็จแล้ว — Real API)"]
    D02["Domain 02: Appointment Management<br/>(เป้าหมายหลัก — 5 ตาราง — Mock 100%)"]
    D00["Domain 00: Core Config<br/>(Prerequisite — Mock 100%)"]
    D06["Domain 06: Staff & Schedules<br/>(Prerequisite — Mock 100%)"]
    D03["Domain 03: Clinical & Recall<br/>(Future Domain — Mock ปะปนใน D02 Store)"]

    UI <--> D01
    UI <--> D02
    UI -. "อ่านเวลาทำการ, วันปิดคลินิก, บริการ" .-> D00
    UI -. "อ่านรายชื่อหมอ, ตารางเวร, วันลา" .-> D06
    UI -. "ปุ่ม Recall Sheet, linkedEncounter, แพ้ยา (แยกออกเฟสนี้)" .-> D03
```

1. **ส่วนที่ทำเสร็จแล้ว (Domain 01):** การค้นหาเจ้าของ/สัตว์เลี้ยง, ลงทะเบียนเจ้าของ/สัตว์ใหม่, `POST /api/v1/emergency-registrations`, เติมประวัติฉุกเฉิน, และสิทธิ์ PDPA เป็นของจริงแล้วใน Backend
2. **ส่วนที่ปะปนของ Domain 03 (Clinical):** บนหน้า `/appointments` มีปุ่ม **ติดตามผล & วัคซีน (Recall Sheet)** (`4 mutations` แก้ `follow_ups` / `vaccination_plans`), การสร้างเลขเคส `ENC-...` (`linkedEncounter`) อัตโนมัติ, ปุ่ม `"เปิด OPD"` (`/encounters`), และกล่อง `clinicalSafety` ที่ปัจจุบันฝังอยู่ใน Mock Store ของ D02 — จึงทำให้ทีม Backend เข้าใจผิดว่าต้องทำ Domain 03 ไปพร้อมกันหรือพยายามขอตัดฟีเจอร์ทิ้ง
3. **ส่วนที่เป็น Prerequisite จาก Domain 00 & Domain 06:** นัดหมายต้องเช็กเวลาทำการ (`core.clinic_business_hours`), วันปิดคลินิก (`core.clinic_closures`), รายการบริการ (`core.service_catalogs`), รายชื่อหมอ (`staff.employees`), ตารางเวร (`staff.work_schedules`) และวันลา (`staff.staff_leaves`) ซึ่งยังไม่มีหน้า Admin ของ D00/D06 ทำให้ต้องกำหนด **Seed + Read-Only Endpoints** ให้ชัดตั้งแต่ต้น
4. **โจทย์ Solo-Vet (หมอคนเดียวทำทุกอย่าง):** UI เดิมสร้างรองรับ Multi-Vet (ปุ่มโอนให้หมออื่น, คอลัมน์แยกหมอ, Dropdown เลือกหมอ) จนทำให้เกิดคำถามว่าตาราง/ฟีเจอร์ไหนยังจำเป็นสำหรับหมอคนเดียว (`SURGERY_BLOCK`, `BREAK`, `EXTRA_OPEN_SLOT`, `Impacted`) และจุดไหนควรคงไว้แต่ปรับ UX

---

## 3. ข้อตกลงร่วมหลัก (Decision Log — ยืนยันแล้ว 8 ข้อ)

| รหัส | หัวข้อ | ข้อตกลงที่ยืนยันใช้เป็นมาตรฐาน | เหตุผลหลัก |
| :--- | :--- | :--- | :--- |
| **DEC-01** | **ขอบเขต Domain 03 (`clinical`)** | แยก Domain 03 ออกจาก API รอบ Domain 02 ทั้งหมด; Queue Mode ทำงานแบบ **Standalone** (`WAITING → IN_SERVICE → ON_HOLD → COMPLETED / CANCELLED`); Safety Card ใช้ข้อมูลที่มีอยู่แล้วใน Domain 01 (`temperament`, `initial_allergy_history`, `initial_medical_history`); และเขียน **D03/D05 Integration Contract** เตรียมไว้ | ให้ Backend โฟกัสเฉพาะ 5 ตารางของ Domain 02 ให้เสร็จไว ไม่หลงขอบเขตไปสร้าง `clinical.*` ก่อนเวลา |
| **DEC-02** | **Prerequisite จาก Domain 00 & Domain 06** | Backend ทำ DB Migration + Seed ข้อมูลตั้งต้น (`clinic_profile`, `clinic_business_hours`, 11 `service_categories`, 24 `service_catalogs`, 1 `CLINIC_OWNER` ใน `staff.employees`, และ `work_schedules` ตั้งต้น) พร้อมเปิด **Read-Only Endpoints** สำหรับ D02 โดยยังไม่ทำหน้า Admin CRUD ของ D00/D06 เต็มรูปแบบ | Domain 02 มี FK ไปยัง `core.service_catalogs` และ `staff.employees` และต้องใช้เช็กเวลาว่างของคลินิกและหมอตั้งแต่วันแรก |
| **DEC-03** | **ปุ่มเพิ่มหมวด/บริการแบบ Inline** | ปิดการใช้งานชั่วคราว (คงปุ่มไว้ในสถานะ **`Disabled` + Muted + Tooltip** รอ Domain 00 — ไม่ซ่อน/ลบ) ใช้ 11 หมวด / 24 บริการที่ Seed ไว้แบบ Read-only ก่อน | `core.service_catalogs` เชื่อมกับราคา (`service_prices`) และภาษี (`is_taxable`) ใน Domain 00/05 การสร้างลัดโดยไม่มี Admin settings เสี่ยงข้อมูลซ้ำซ้อน |
| **DEC-04** | **~~สถาปัตยกรรม Solo-Vet vs Multi-Vet~~ *(ถูกแทนที่ด้วย `DEC-09`)* ** | ~~คง `veterinarian_id` และ Disabled UI~~ | *(ยกเลิก — ดู `DEC-09` ด้านล่าง)* |
| **DEC-09** | **Signed-In User Default & Defer Employee Domain *(แทนที่ `DEC-04`)* ** | เลื่อน Domain Employee (`staff.employees`, `vet_licenses`, `work_schedules`, `staff_leaves`) ไปเป็นลำดับสุดท้าย ลบการเลือก/โอน/กรองสัตวแพทย์และผู้ช่วยผ่าตัดออกจาก Schema & UI ทั้งหมด ให้ **User ที่ Sign-in ปัจจุบัน (`currentStaff`)** เป็นผู้รับผิดชอบเคสและแสดงชื่อแบบ Dynamic (ไม่มีเลข `สพ.ว.` และไม่มี `actorStaffId`/`actorRole` ใน Input); เปลี่ยน `veterinarian_schedule_exceptions` เป็น **`clinic_schedule_exceptions`** ระดับคลินิก; เปลี่ยน `VET_UNAVAILABLE` เป็น **`PROVIDER_UNAVAILABLE`**; คง `requires_veterinarian` เฉพาะใน Real Backend API แบบซ่อน Checkbox บน UI; ลบเมนูและ Route `/staff/*` | ลดความซับซ้อนและไม่ต้องดูแล Domain Employee ก่อนเวลาอันควร ขณะยังคงความสามารถกันสล็อตผ่าตัด/พัก/เปิดเสริมระดับคลินิกครบถ้วน |
| **DEC-05** | **เคสฉุกเฉิน 15 วินาที (`J-10`)** | Frontend เรียก Domain 01 `POST /api/v1/emergency-registrations` ที่มีอยู่แล้ว ตามด้วย Domain 02 `POST /api/v1/queues/walk-in` (ส่ง `priority_level = "EMERGENCY"`); ป้าย `"รอเติมประวัติ"` คำนวณแบบ Dynamic จากข้อมูล D01 (`tax_id IS NULL` หรือขาด Address/Consent) **ไม่เพิ่มคอลัมน์ในตารางคิว** | ใช้ประโยชน์จาก API Domain 01 ที่เสร็จแล้วได้ทันทีโดยไม่สร้างข้อมูลซ้ำซ้อนระหว่างโดเมน |
| **DEC-06** | **การแจ้งเตือน (`appointment_reminders`), PDPA และ LINE OA** | ตัดช่องทาง `SMS` และ `EMAIL` ออก เหลือ **`PHONE` และ `LINE_OA`**; ในรอบ D02 ทำเป็น **Manual Contact/Reminder Log + ตรวจ PDPA (`owner.owner_consents` ประเภท `APPOINTMENT`) และสถานะสัตว์ (`LOST`/`DECEASED`) จริงที่ Backend**<br>*(Technical Catch: `owner.owners.line_id` ปัจจุบันเป็น LINE ID handle ทั่วไป ไม่ใช่ `userId` รูปแบบ `U...` ที่ LINE Messaging API ต้องการ จึงระบุการเพิ่ม `line_user_id` + LINE Webhook เป็นเฟสเชื่อมต่อ LINE OA จริงหลังจบ D02)* | ทำให้บันทึกประวัติติดต่อและบังคับกฎ PDPA ได้จริงทันที โดยไม่ติดคอขวดจากการแก้ Schema ของ Domain 01 และ LINE Webhook |
| **DEC-07** | **มาตรฐาน Schema & Enum Alignment** | ยึด Frontend Zod Schemas เป็นหลักในจุดที่แตกต่างจากเอกสาร DB เดิม: (1) ขยาย `appointment_type` เป็น **12 ค่า**, (2) ปรับ `queue_status` เป็น **5 ค่า** (ตัด `SKIPPED`), (3) เพิ่ม `cancellation_reason TEXT NULL` ใน `appointment.queue_entries` | ลดการรื้อโค้ด Frontend ที่มีอยู่ 271 ไฟล์ และสะท้อนการใช้งานหน้างานจริงของคลินิก |
| **DEC-08** | **ลำดับการส่งมอบ Backend (Delivery Sequence)** | สร้าง Migration 5 ตารางของ D02 + Seed D00/D06 พร้อมกันใน **Step 0** แล้วส่งมอบ API เป็น **3 เฟส**: **Phase 1 (Queue Mode) → Phase 2 (Appointment Calendar & Schedule Exceptions) → Phase 3 (Reminders & Impacted Queue)** | คลินิกใช้ระบบคิว Walk-in และรับเคสหน้าเคาน์เตอร์ทุกวันตั้งแต่วันแรก จากนั้นค่อยต่อยอดตารางนัดหมายล่วงหน้าและการจัดการแจ้งเตือน/ผลกระทบ |

---

## 4. ลำดับการพัฒนาที่แนะนำ (Step 0 → Phase 1 → Phase 2 → Phase 3)

```mermaid
flowchart TD
    S0["Step 0: Foundation & Prerequisites<br/>1. Migrate 5 ตาราง appointment.* ตาม DEC-07<br/>2. Seed D00 (clinic_profile, business_hours, 11 categories, 24 services)<br/>3. Seed D06 (1 CLINIC_OWNER + work_schedules)<br/>4. เปิด 4 Read-Only APIs (D00 + D06)"]

    P1["Phase 1: Queue Mode (Daily Ops)<br/>- กระดานคิวรายวัน + นัดหมายวันนี้ (GET)<br/>- เปิดคิว Walk-in ปกติ + คิวฉุกเฉินเชื่อม D01<br/>- เช็คอินนัดหมายเข้าคิว + No-Show<br/>- แก้ไขคิว + Standalone State Machine (5 สถานะ)<br/>- แสดง Safety Alert จาก D01 + คำนวณโปรไฟล์ไม่ครบ"]

    P2["Phase 2: Appointment Calendar & Exceptions<br/>- ตารางนัดหมายรายวัน/สัปดาห์/เดือน<br/>- สร้างนัด + 6-Layer Slot Availability Engine<br/>- แก้ไขนัด + Audit Log, ยืนยันนัด<br/>- เลื่อนนัดแบบเชื่อมประวัติ (Reschedule Chain)<br/>- เปลี่ยนหมอ (Reassign Vet) + ยกเลิกนัด (ห้ามลบจริง)<br/>- สร้าง/ยกเลิกช่วงเวลาพิเศษ (SURGERY_BLOCK, BREAK, EXTRA_OPEN)"]

    P3["Phase 3: Reminders, Disruption & Contracts<br/>- บันทึกแจ้งเตือน PHONE / LINE_OA + ตรวจ PDPA จริง<br/>- Auto-log แจ้งเตือนเมื่อเลื่อน/ยกเลิกนัด<br/>- ค้นหานัดหมายที่ได้รับผลกระทบ (Impacted Queue)<br/>- Integration Contracts สำหรับ D03, D05 และ LINE Webhook"]

    S0 --> P1 --> P2 --> P3
```

### เหตุผลของลำดับ "ทำอะไรก่อน-หลัง" (สรุปสำหรับพูดคุยกับ Backend)
1. **ทำไมต้อง Migrate 5 ตารางพร้อมกันใน Step 0?**  
   เพราะ `queue_entries.appointment_id` อ้างอิง Foreign Key ไปที่ `appointment.appointments` และตารางทั้งหมดอ้างอิง `core.service_catalogs` กับ `staff.employees` การสร้าง Schema + Seed ใน Step 0 รอบเดียวทำให้ไม่ต้องแก้ Migration ซ้ำหลายครั้ง
2. **ทำไมส่งมอบ API Phase 1 (Queue Mode) ก่อน?**  
   หน้างานคลินิกสัตว์แพทย์เดี่ยวรับลูกค้า Walk-in และฉุกเฉินทุกวัน หากเชื่อม `Queue Mode` กับ Domain 01 (`owners`, `pets`, `emergency-registrations`) ได้ก่อน คลินิกสามารถเปิดรับเคสจริงบนระบบได้ทันที
3. **ทำไม Phase 2 (Appointment Calendar + Schedule Exceptions) ถึงมาคู่กัน?**  
   ระบบจองนัดหมายไม่สามารถทำงานได้หากขาด `veterinarian_schedule_exceptions` เพราะหมอคนเดียวต้องใช้ `SURGERY_BLOCK` กันเวลาผ่าตัด, `BREAK` กันเวลาพัก, และ `EXTRA_OPEN_SLOT` เปิดเวลาเสริม มิฉะนั้นลูกค้านัดตรวจทั่วไปจะจองทับเวลาผ่าตัด
4. **ทำไม Phase 3 (Reminders + Impacted Queue) อยู่ลำดับท้ายของ Domain 02?**  
   `appointment_reminders` และ `ImpactedAppointments` อาศัยข้อมูลจากนัดหมายและเวลาพิเศษใน Phase 2 ทั้งหมด เมื่อ Phase 2 เสถียรแล้วจึงต่อระบบ Log การแจ้งเตือน (พร้อมกฎ PDPA) และการจัดการนัดที่ชนวันปิด/บล็อกเวลาได้อย่างครบถ้วน
