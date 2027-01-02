# 02 — รายงานเปรียบเทียบความครบถ้วนและจุดขัดแย้ง (Queue Mode vs Appointment Mode)

> [!NOTE]
> **อัปเดตล่าสุด (ถอดระบบ Queue):** ระบบยกเลิกหน้า `/queues`, ตาราง `appointment.queue_entries`, บัตรคิว `Q-xxx` และสถานะ `CHECKED_IN` แล้ว โดยรวม Flow เข้าหน้า `/appointments` (ปุ่ม "นัดหมายวันนี้" และ Split Button "สร้างนัดหมายใหม่ ▾" → Walk-in / รับเคสฉุกเฉินด่วน) และใช้ 4 ขั้นตอน `จองนัด → ยืนยันนัด → เข้าตรวจ → ปิดเคส` เชื่อมตรงกับ `Encounter` ดูสเปกล่าสุดที่ [02.Appointment_Management.md](../BusinessDomain/02.Appointment_Management.md) และ [02.appointment.md](../Database/02.appointment.md)

> **วัตถุประสงค์:** ตรวจสอบความสอดคล้องแบบ 360 องศา ระหว่าง **หน้าจอ UI จริง (`/appointments`)**, **Shared Zod Schemas (`src/shared/schemas/`)**, และ **เอกสารอ้างอิง (`BusinessDomain/02`, `Database/02`, `UserJourneys`)** โดยแยกวิเคราะห์ชัดเจนเป็น **โหมดคิว (Queue Mode)** และ **โหมดนัดหมาย (Appointment Mode)** พร้อมจำแนกสถานะเป็น 3 กลุ่ม: *ดีอยู่แล้ว*, *ยังขาด/ขัดแย้ง/มีบั๊ก*, และ *รอพัฒนาในเฟส/โดเมนถัดไป*

---

## หมวด A: โหมดคิวรับบริการรายวัน (Queue Mode — `?mode=queue`)

### A.1 สิ่งที่ดีและพร้อมใช้งานแล้ว (Ready / Well-Designed)

1. **Kanban Board & การจัดลำดับความเร่งด่วน (`QueueKanbanBoard`, `QueueMobileTabsBoard`):**
   - รวมทั้ง `APPOINTMENT` และ `WALK_IN` ไว้ในกระดานเดียวตามแนวคิด Ultra-Lean (`appointment.queue_entries`) ครบถ้วน
   - แสดง 4 ช่องสถานะ (`รอเรียกคิว`, `กำลังตรวจ`, `รอผลตรวจ`, `เสร็จสิ้น / ยกเลิก`) รองรับทั้ง Desktop Drag-and-Drop และ Mobile Tabs
   - เรียงลำดับถูกต้องตามกฎ: **`EMERGENCY` → `URGENT` → `NORMAL` แล้วตามด้วย `arrivedAt ASC` / `sequenceNumber ASC`**
2. **Summary Metrics & Progress Bar (`QueueSummary`):**
   - แสดงจำนวนคิวที่กำลังดูแล (`WAITING + IN_SERVICE + ON_HOLD`), ป้ายนับ `ฉุกเฉิน` / `เร่งด่วน`, แถบสัดส่วนสถานะ, และปุ่มลัดไปยังรายการ **"นัดหมายวันนี้รอเช็คอิน"**
3. **Strict No-Triage Boundary (`P-06`):**
   - ฟอร์มเปิดคิว Walk-in และ Edit Queue ไม่มีการป้อนน้ำหนักหรือสัญญาณชีพ (Vitals) บนหน้า D02 ตรงตามข้อกำหนดให้ไปบันทึกใน D03 ทั้งหมด
4. **การเชื่อมกับ Domain 01 จริงใน Walk-in & Emergency (`WalkInPetSection`, `WalkInEmergencyModal`, `QueueDetailCompleteProfile`):**
   - ค้นหาเจ้าของ/สัตว์เลี้ยงผ่าน `AppPetOwnerCombobox` จาก Real API (`getOwnersQuery`, `getPetsQuery`, `getPetByIdQuery`)
   - รองรับลงทะเบียนเจ้าของ/สัตว์ใหม่แบบ Inline โดยไม่เสีย Draft ฟอร์มคิว (`USAB-15`)
   - มี Guard ป้องกันเปิดคิวซ้ำ (`IN_QUEUE`), บล็อกสัตว์ที่สถานะไม่ใช่ `ACTIVE` (`UNAVAILABLE`), และตรวจจับนัดหมายวันนี้เพื่อเสนอ **1-Click Check-in (`HAS_APPOINTMENT`)**
   - **`WalkInEmergencyModal`** เรียก **Real Domain 1** `POST /api/v1/emergency-registrations` พร้อมเช็กเบอร์โทรซ้ำแบบ Real-time
   - **`QueueDetailCompleteProfile`** ตรวจสอบความครบถ้วนของข้อมูลจริงจาก `getOwnerByIdQuery` และไล่เปิด `OwnerFormDialog` → `PetFormDialog` ตามลำดับ
5. **Today's Appointments Check-in (`QueueTodayAppointmentSheet`):**
   - แยก 3 แท็บชัดเจน (`รอเช็คอิน`, `เช็คอิน/เสร็จ`, `ไม่มา/อื่น ๆ`), แสดงเวลาเลยนัด/ใกล้ถึงนัด, รองรับเช็คอินเข้าคิว และบันทึกไม่มาตามนัด (`NoShowDialog`)

---

### A.2 สิ่งที่ยังขาด / ขัดแย้งกับเอกสาร / มีบั๊ก (Gaps, Schema Drifts & Bugs)

| รหัส | สถานะ | ประเด็นที่พบ | ตำแหน่งในโค้ด / เอกสาร | รายละเอียดปัญหาและผลกระทบ | แนวทางแก้ไข (ตามข้อตกลง) |
| :--- | :---: | :--- | :--- | :--- | :--- |
| **Q-GAP-01** | `[x] DONE (Docs)`<br>`[ ] WAIT MIGRATION` | **คอลัมน์ `cancellation_reason` ไม่มีใน DB Doc** | `queue-responses.schema.ts:102` vs `02.appointment.md` | UI/Schema มี `cancellationReason` แต่เอกสาร DB เดิมมีแค่ `notes` | **แก้ `docs/Database/02.appointment.md` แล้ว (DEC-07):** เพิ่ม `cancellation_reason TEXT NULL`; `[ ] WAIT BACKEND` สร้างจริงใน Migration |
| **Q-GAP-02** | `[x] DONE (Docs)`<br>`[ ] WAIT MIGRATION` | **ENUM `queue_status` มี `SKIPPED` ใน DB แต่ไม่มีใน UI** | `queue-enums.schema.ts:23-29` vs `02.appointment.md:147` | เอกสาร DB เดิมมี 6 ค่า (`... SKIPPED ...`) แต่ UI/Schema มี 5 ค่า | **แก้ `docs/Database/02.appointment.md` แล้ว (DEC-07):** ตัด `SKIPPED` เหลือ 5 ค่า; `[ ] WAIT BACKEND` ทำใน DB Migration |
| **Q-GAP-03** | `[x] DONE (Frontend)` | **บั๊ก Two-Stage Intake (`NO_KNOWN_ALLERGIES` ผิดกฎ)** | `src/client/features/appointments/helpers/queue/queue-form-mapper.helper.ts` | เดิมเซ็ต `NO_KNOWN_ALLERGIES` / `NO_KNOWN_CONDITIONS` อัตโนมัติเมื่อ `initial*` ว่าง — ขัดกฎ `01.owner_and_pet.md` & `P-06` | **แก้ Frontend แล้ว:** ปรับทั้ง `mapRegistryPetToWalkInState` และ `mapPetCreatedPayloadToWalkInState` เป็น `UNASSESSED`; `[ ] WAIT BACKEND` ให้ API บังคับกฎเดียวกัน |
| **Q-GAP-04** | `[ ] WAIT BACKEND/D01` | **`POST /api/v1/emergency-registrations` ไม่บันทึก `PRIVACY_POLICY` consent** | `emergency-registration-api.schemas.ts` vs `J-10` & `queue-inputs.schema.ts:98` | UI ติ๊ก `verbalPrivacyAccepted = true` แต่ Domain 1 API ปัจจุบันบันทึก 0 แถวลง `owner.owner_consents` | **โน้ตให้ทีม Backend / D01:** บันทึกไว้ใน Gap ของ D01 (`emergency-registrations`) และให้ Backend D02 คำนวณ `registrationCompleteness` จากการมีอยู่ของ `tax_id`, `address`, `privacy_policy` จริง |
| **Q-GAP-05** | `[x] DONE (Mock)`<br>`[ ] WAIT BACKEND` | **Mark No-Show ฝั่ง Queue ขาด `no_show_marked_at` และไม่ซิงค์ตารางนัด** | `queues.mock-store.ts` (`markAppointmentNoShowInStore`) vs `appointments.mock-store.ts` | เดิมไม่บันทึก `noShowMarkedAt`, ไม่ตรวจ `bookingStatus` และไม่ซิงค์กับ `appointments.mock-store` | **แก้ Mock แล้ว:** ตรวจ status, บันทึก `noShowMarkedAt`, และซิงค์ไปยัง `appointments.mock-store`; `[ ] WAIT BACKEND` รวมเป็น `POST /api/v1/appointments/{id}/no-show` |
| **Q-GAP-06** | `[x] DONE (Mock)`<br>`[ ] WAIT BACKEND` | **Check-in Guard, ยกเลิกคิวที่เช็คอินแล้ว & Reset เลขคิวรายวัน** | `queues.mock-store.ts`, `02.appointment.md`, `J-06 §6.3` | เดิมยกเลิกคิว `CHECKED_IN` แล้วเปลี่ยนนัดเป็น `CANCELLED`, walk-in/emergency ข้าม guard บางตัว, และไม่มี Partial UNIQUE | **แก้ Mock แล้ว:** Pre-exam cancel คืน `CONFIRMED`, `createWalkInQueue` เช็ก `petStatus === "ACTIVE"`, Emergency เช็ก `ensureNoActiveQueueForPet`; `[ ] WAIT BACKEND` ทำ Partial Unique + Daily Reset ตาม `Asia/Bangkok` |
| **Q-GAP-07** | `[x] DONE (Frontend)` | **ปุ่ม `"ดูรายละเอียดนัดหมาย"` ใน Queue Detail ไม่เปิดหน้ารายละเอียด** | `use-queue-detail-appointment.ts` | เดิมเปลี่ยนแค่ URL ไป `?mode=appointment&range=day` ไม่ตั้งวันที่และไม่เปิด Sheet นัด | **แก้ Frontend แล้ว:** เปิดวันของนัด (`day` view) + เรียก `openAppointmentDetail(appointmentId)` ทันที |
| **Q-GAP-08** | `[x] DONE (Mock Guard)`<br>`[ ] WAIT BACKEND` | **Mock Split-Brain ระหว่าง `queues` กับ `appointments` + Fake ID 9001+/9101+** | `queues.mock-store.ts`, `appointments.mock-store.ts`, `queues.mock-seed.ts`, `mock-patient-guard.helper.ts` | 1) เปลี่ยนสถานะคิวไม่สะท้อนกลับตารางนัด 2) Service seed ไม่ตรงกัน 3) Mock ID 9000+/9100+ ยิง 404 ไป D01 | **แก้ Frontend/Mock แล้ว:** ซิงค์ 2 ทาง + ปรับ seed `apt101..104` + กัน Mock ID ไม่ให้ยิง 404 ไป D01 + เพิ่ม `fallbackPatient` ตอน Rebook; `[ ] WAIT BACKEND` แทนที่ด้วย DB จริง |
| **Q-GAP-09** | `[x] DONE (Frontend)` | **Search รายชื่อเจ้าของ/สัตว์ จำกัดแค่ 100 รายการ** | `useWalkInClientDirectory` (`use-queues.ts`) + registration contexts | เดิมดึงแค่ `page: 1, limit: 100` ครั้งเดียวแล้วกรองฝั่ง Client | **แก้ Frontend แล้ว:** เชื่อม Debounced Server Search (`search` query param) ของ D01 ทั้งใน Walk-in และ Appointment Booking |
| **Q-GAP-10** | `[x] DONE (Frontend)` | **Schema Duplication & Dead Exports (`SCHEMA-07`)** | `queue-enums.schema.ts`, `queue-inputs.schema.ts` | ก๊อปปี้ enum ซ้ำจาก `appointment-enums.schema.ts` + unused `queueTaxIdSchema`, `queuePostalCodeSchema` | **แก้ Frontend Shared Schemas แล้ว:** Import จาก `appointments/appointment-enums.schema.ts` และลบ dead exports ออก |

---

### A.3 สิ่งที่ต้องรอพัฒนาใน Domain / Phase ถัดไป (Deferred)

1. **การเปิดเวชระเบียนอัตโนมัติ (`clinical.encounters` / `ENC-...`) และหน้า `/encounters` (Domain 03):**
   - `[x] DONE (Frontend Capability Gated)` — ปุ่ม `"เปิด OPD"` ใน `QueueDetailTimelineSection` คงไว้บน UI ในสถานะ **`aria-disabled="true"` + Muted + Tooltip** คุมด้วย `enableD03OpdNavigation: false`; `[ ] WAIT BACKEND / D03` `linkedEncounter` คืนค่า `null` ไปก่อนใน D02
2. **ประวัติแพ้ยา / โรคประจำตัว / คำเตือนทางการแพทย์จาก `clinical.pet_*` (Domain 03):**
   - `[x] DONE (Frontend Capability Gated)` — แสดงข้อมูลจาก Domain 01 + `UNASSESSED` พร้อมข้อความ Muted แจ้งว่าประวัติถาวรจะบันทึกจากห้องตรวจ OPD (Domain 03)
3. **การปิดคิวและปิดนัดอัตโนมัติเมื่อชำระเงิน POS (`billing.invoices = 'PAID'`) (Domain 05):**
   - `[ ] DEFERRED (D05)` — ในรอบ D02 ใช้การกด `"ปิดเคส"` (`COMPLETED`) บนหน้า Queue Board โดยตรง

---

## หมวด B: โหมดปฏิทินนัดหมาย (Appointment Mode — `?mode=appointment`)

### B.1 สิ่งที่ดีและพร้อมใช้งานแล้ว (Ready / Well-Designed)

1. **ปฏิทิน 3 มุมมอง + Drag-and-Drop (`AppointmentByDate`, `AppointmentByWeek`, `AppointmentByMonth`, `AppointmentDndProvider`):**
   - แสดงช่วงเวลา 08:00–21:00 น. พร้อม Snap ทุก 15 นาที, เส้นเวลาปัจจุบันสีแดง, สีแบ่งตามประเภทบริการ, และ Overlay แสดงเวลาทำการ/วันปิดคลินิก/เวรหมอ/วันลา/เวลาพิเศษ
   - ลากวาง (Drag-and-Drop) เพื่อเลื่อนนัดบน Day/Week view พร้อมตรวจ Slot ว่างแบบ Real-time ก่อนเปิด `AppointmentRescheduleConfirmDialog`
   - `AppointmentByWeek` รองรับการแสดง Overlay เวรและบล็อกเวลาของหมอคนเดียวโดยอัตโนมัติ (`singleOverlayVetId`)
2. **3-Step Booking Wizard (`AppointmentNewSheet`):**
   - Step 1: เลือกเจ้าของ/สัตว์ (Real Domain 1 + Inline Create) + เลือกวันเวลา/หมอ พร้อม **Smart Slot Suggestion** แนะนำเวลาว่าง 3–4 ช่วงถัดไปอัตโนมัติเมื่อชนคิวเดิม
   - Step 2: เลือกประเภทการนัด + บริการหลายรายการพร้อมตรวจความสอดคล้องประเภทและชนิดสัตว์ + คำนวณเวลาอัตโนมัติ
   - Step 3: เลือกช่องทางจอง (4 ปุ่ม Radio Card ตาม `USAB-07`) + สวิตช์ยืนยันนัดทันที + เหตุผลและหมายเหตุ
3. **Appointment Detail Workflow & Lifecycle (`AppointmentDetailSheet`):**
   - แสดง Workflow Stepper 3 ขั้น, ป้าย PDPA, ปุ่มกดยืนยันนัดเร็ว (`confirmationStatus`), ประวัติการเลื่อนนัด (`rescheduledFrom/To`), ประวัติแจ้งเตือน, และ 5 Dialogs ครบวงจร (Reschedule, Reassign Vet, Reminder, No-Show, Cancel)
4. **Veterinarian Schedule Exceptions (`AppointmentScheduleExceptionSheet`):**
   - รองรับทั้ง 5 ประเภท (`SURGERY_BLOCK`, `EMERGENCY_BUFFER`, `BREAK`, `NO_BOOKING_SLOT`, `EXTRA_OPEN_SLOT`), มีตัวตรวจการชนนัดหมายเดิมก่อนบันทึก, และกดจัดการนัดที่ชนได้ทันที
   - **พิเศษ (ดีมาก):** รองรับให้เคสประเภท `SURGERY`/`DENTAL` จองลงใน `SURGERY_BLOCK` ได้โดยไม่ถูกบล็อก
5. **Impacted Appointments Queue (`AppointmentImpactedSheet`):**
   - รวบรวมนัดหมายที่ได้รับผลกระทบจากการปิดคลินิก, วันลาหมอ, และบล็อกเวลา พร้อมตัวกรองเคสที่ **"ต้องโทรแจ้งเอง"** (ไม่มี PDPA consent) และ Flow กลับมายัง Sheet เดิมอัตโนมัติหลังจัดการแต่ละรายการ

---

### B.2 สิ่งที่ยังขาด / ขัดแย้งกับเอกสาร / มีบั๊ก (Gaps, Schema Drifts & Bugs)

| รหัส | สถานะ | ประเด็นที่พบ | ตำแหน่งในโค้ด / เอกสาร | รายละเอียดปัญหาและผลกระทบ | แนวทางแก้ไข (ตามข้อตกลง) |
| :--- | :---: | :--- | :--- | :--- | :--- |
| **A-GAP-01** | `[x] DONE (Docs)`<br>`[ ] WAIT MIGRATION` | **`appointment_type` มี 12 ค่าใน Frontend vs 9 ค่าใน DB Doc** | `appointment-enums.schema.ts` vs `02.appointment.md:56` | Frontend ใช้ 12 ค่า (decouple ออกจาก `core-enums` แล้ว) | **แก้ `docs/Database/02.appointment.md` แล้ว (DEC-07):** ขยายเป็น 12 ค่าตรงกับ Frontend Schema; `[ ] WAIT BACKEND` ทำใน DB Migration |
| **A-GAP-02** | `[x] DONE (Frontend)` | **รหัสหมวดบริการใน `core-enums.schema.ts` ไม่ตรง `00.core.md` และ Seed** | `core-enums.schema.ts` vs `core.mock-seed.ts` & `00.core.md` | เดิม Schema ใช้ `DIAGNOSTIC`, `OTHER` แต่ Seed และ DB Doc ใช้ `DIAGNOSTIC_IMAGING`, `OTHER_SERVICES` | **แก้ Frontend Shared Schema แล้ว:** ปรับ `core-enums.schema.ts` และ `appointment-service-matching.helper.ts` เป็น `DIAGNOSTIC_IMAGING`, `OTHER_SERVICES` |
| **A-GAP-03** | `[x] DONE (Docs & UI)`<br>`[ ] WAIT MIGRATION` | **ช่องทางแจ้งเตือนยังมี `SMS` / `EMAIL` และ Seed ผิดกฎ PDPA** | `appointment-enums.schema.ts`, `appointments.mock-seed.ts`, `02.appointment.md` | 1) ข้อตกลงใหม่ตัด `SMS`/`EMAIL` ออก เหลือเฉพาะ `PHONE`, `LINE_OA`<br>2) Seed reminder #2 ใส่ `PHONE` + `BLOCKED_NO_CONSENT` | **แก้ Frontend, Seed และ `02.appointment.md` แล้ว:** เหลือเฉพาะ `PHONE`, `LINE_OA` และแก้ Seed #2 เป็น `LINE_OA`; `[ ] WAIT BACKEND` บังคับใน DB Migration |
| **A-GAP-04** | `[ ] DEFERRED (Post-D02)` | **`owner.owners.line_id` ใช้ยิง LINE Messaging API Push จริงไม่ได้** | `01.owner_and_pet.md:37`, `owner-inputs.schema.ts:79` | `line_id` เก็บเป็น LINE ID handle ของลูกค้า ไม่ใช่ 33-char `userId` (`U...`) จาก Webhook/LIFF | **บันทึกใน Spec (DEC-06):** รอบ D02 บันทึก Log + ตรวจ PDPA จริง และวางแผนเพิ่ม `line_user_id` + Webhook เป็นเฟสถัดไป |
| **A-GAP-05** | `[x] DONE (Mock)`<br>`[ ] WAIT BACKEND` | **บั๊ก `update / reassignVet / updateConfirmation` เผลอตัดลิงก์ Recall** | `appointments.mock-store.ts` | เดิม unlink `followUps`/`vaccinePlans` เมื่อแก้ไข, เปลี่ยนหมอ, และยืนยันนัด | **แก้ Frontend Mock แล้ว:** เอา unlink ออก (ให้ unlink เฉพาะ `CANCELLED`/`NO_SHOW`); `[ ] WAIT BACKEND` บังคับใน Backend Spec |
| **A-GAP-06** | `[x] DONE (Mock)`<br>`[ ] WAIT BACKEND` | **Flag แจ้งเตือนตอนเลื่อน/เปลี่ยนหมอ/ยกเลิกนัดถูกเพิกเฉย** | `appointments.mock-store.ts` (`reschedule`, `reassignVet`, `cancel`) | เดิมตั้ง flag แล้วไม่สร้างแถวแจ้งเตือน | **แก้ Mock แล้ว:** Auto-create reminder log ตาม flag; `[ ] WAIT BACKEND` ทำเป็น Atomic Transaction จริงพร้อมตรวจ PDPA |
| **A-GAP-07** | `[x] DONE (Frontend)`<br>`[ ] WAIT BACKEND` | **การคำนวณความจุเมื่อ `veterinarian_id = NULL` และช่องโหว่ Slot Engine** | `appointment-slot-availability.helper.ts` | เดิม `veterinarianId === null` ไม่เช็กว่ามีหมอว่างและ Closure end-of-day เป็น `23:59` | **แก้ Frontend Slot Engine แล้ว:** ใช้ `23:59:59.999` + เช็ก `NO_AVAILABLE_VET` เมื่อ `veterinarianId === null`; `[ ] WAIT BACKEND` ทำ Server 6-Layer Engine + buffer + state guard |
| **A-GAP-08** | `[x] DONE (Frontend Input)`<br>`[ ] WAIT BACKEND` | **Client ส่งข้อมูล Snapshot บริการเอง และขาด `core.audit_logs`** | `appointment-inputs.schema.ts`, `appointments.mock-store.ts`, edit/new booking hooks | เดิม Client ส่ง `serviceCodeSnapshot` / `serviceNameSnapshot` มาเอง | **แก้ Frontend Input & Mock Store แล้ว:** Client ส่งเฉพาะ `{ serviceCatalogId, durationMinutes, notes }` แล้วฝั่ง store resolve snapshot; `[ ] WAIT BACKEND` อ่านจาก `core.service_catalogs` + เขียน `core.audit_logs` |
| **A-GAP-09** | `[x] DONE (Frontend)` | **Schema `veterinarianScheduleException` อยู่ผิดโฟลเดอร์โดเมน** | `src/shared/schemas/appointments/appointment-*.schema.ts` | เดิม Response DTO และ Enums อยู่ใน `employees/` | **แก้ Frontend Shared Schemas แล้ว:** ย้าย Enum + DTO ทั้งหมดไป `src/shared/schemas/appointments/` และอัปเดต import ทั้งหมด |
| **A-GAP-10** | `[x] DONE (Frontend)` | **UX/UI Gaps ในมุมมอง Week/Month, Mobile และ Solo-Vet** | `AppointmentImpactBanner`, `AppointmentRangePaginationTrigger`, `AppointmentDetailInfoCard`/`Footer`/`ImpactedCard`, `AppointmentByDate`/`DayVetColumn` | 1) ImpactBanner เห็นเฉพาะ day 2) Mobile ซ่อน `<` `>` 3) Solo-Vet ซ่อน Reassign Vet และคอลัมน์ `"ยังไม่ระบุหมอ"` ยุบไม่ได้ | **แก้ Frontend แล้ว:** ImpactBanner ครบ 3 มุมมอง, เปิดปุ่ม `<` `>` บน Mobile, ปุ่ม Reassign Vet เป็น `aria-disabled="true"` + Muted + Tooltip, และคอลัมน์ `"ยังไม่ระบุสัตวแพทย์"` ยุบ/ขยายได้ |

---

### B.3 สิ่งที่ต้องรอพัฒนาใน Domain / Phase ถัดไป (Deferred)

1. **ปุ่มสร้างหมวดบริการและรายการบริการใหม่แบบ Inline (`+ เพิ่มหมวดบริการใหม่`, `+ เพิ่มรายการบริการใหม่`) (Domain 00):**
   - `[x] DONE (Frontend Capability Gated)` — คงปุ่มไว้ในสถานะ **`aria-disabled="true"` + Muted + Tooltip** รอเชื่อมต่อ Domain 00 (`enableD00InlineServiceCreate: false`)
2. **แท็บติดตามผลตรวจ & วัคซีน (`AppointmentRecallSheet`) และ Auto-Link/Unlink กับ `clinical.follow_ups` & `clinical.vaccination_plans` (Domain 03):**
   - `[x] DONE (Frontend Capability Gated)` — คงปุ่ม `"ติดตามผล & วัคซีน"` ใน Header เป็น **`aria-disabled="true"` + Muted + Tooltip** (ซ่อน Badge `overdueCount` ชั่วคราว) รอเชื่อมต่อ Domain 03 (`enableD03Recall: false`)
3. **การเชื่อมต่อ LINE Messaging API ยิงข้อความอัตโนมัติ & Cron Job แจ้งเตือนล่วงหน้า (Post-D02):**
   - `[ ] DEFERRED (Post-D02)` — เพิ่ม `owner.owners.line_user_id` + LINE OA Webhook + Background Scheduler
4. **การจัดการตารางเวร วันลา และวันปิดคลินิกเต็มรูปแบบ (`/settings`, `/staff/schedules`, `/staff/leaves`) (Domain 00 & 06):**
   - `[ ] DEFERRED (D00/D06)` — รอบ D02 ใช้การ Seed + Read-Only APIs ก่อน

---

## หมวด C: บั๊กระดับระบบรวมและเอกสารต้นทาง (Cross-Mode & Cross-Doc Bugs)

1. **`[x] DONE (Frontend)` — ช่องค้นหารวม `Ctrl+K` (`DashboardSearchDialog`) ใช้การค้นหาไม่ได้จริง:**
   - ย้าย `query`, `scope`, `activeIndex`, refs และ `resetSearchState` เข้าสู่ `DashboardSearchProvider` (`dashboard-search.context.tsx`) เรียบร้อยแล้ว
2. **`[x] DONE (Docs)` — ความสอดคล้องระหว่าง `J-10` กับ `docs/Database/01.owner_and_pet.md` (Domain 01):**
   - อัปเดต [`01.owner_and_pet.md`](../Database/01.owner_and_pet.md) ให้มีข้อยกเว้น `POST /api/v1/emergency-registrations` (`tax_id = NULL`, 0 addresses, 0 consents จนกว่าจะเติมข้อมูลครบ) ตรงกับพฤติกรรมจริงของ API Domain 01 แล้ว (ส่วนการบันทึก verbal `PRIVACY_POLICY` consent ตั้งแต่ตอนฉุกเฉินยังคงรอปรับใน D01 หากต้องการ)
3. **`[ ] DEFERRED (Mock Dev UX)` — ปุ่ม `resetAppointmentsMock` มีโค้ดแต่ไม่มี Trigger บนหน้าจอ:**
   - `useResetAppointmentsMockMutation` ถูกเปิดไว้ใน `useAppointmentActions()` (`use-appointments.ts:142`) และ `reset-core-mock.mutate.ts` มีอยู่ แต่ไม่มีปุ่มเรียกใช้บนหน้าจอ (และไม่รีเซ็ต `queues.mock-store`)
4. **`[ ] WAIT BACKEND` — ผลกระทบข้ามโดเมนจาก `owner.pets.status = 'DECEASED' / 'LOST'` (`J-12`):**
   - ปัจจุบันเมื่อเปลี่ยนสถานะสัตว์เป็น `DECEASED` ใน Domain 01 ยังไม่มี Hook มายกเลิกนัดหมายล่วงหน้าใน Domain 02 แบบอัตโนมัติ (ต้องกำหนดไว้ใน Cross-Domain Contract ของเอกสารฉบับที่ `03`)
