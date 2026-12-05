# 01 — ภาพรวมขอบเขตและการเชื่อมโยง Domain (`/appointments`)

> เอกสารฉบับนี้เป็นส่วนหนึ่งของชุดเอกสารออกแบบก่อนลงมือทำสำหรับหน้า `src/routes/_private/appointments` (`ตารางนัดหมาย`) โดยจัดทำหลังจากการระดมสมองร่วมกัน และยึดตามกฎใน `.agents/rules/*`, `.agents/references/*`, เอกสาร Business Domain (`02`, `03`, `06`), เอกสาร Database (`00`, `01`, `02`, `03`, `06`) และทักษะ `ux-architect` / `shadcn` / `mindful-feature-engineer`

---

## 1. เป้าหมายทางธุรกิจและหลักการออกแบบ (Domain & Product Intent)

หน้า `/appointments` เป็นศูนย์กลางบริหารงานนัดหมายล่วงหน้าของคลินิกสัตวแพทย์เดี่ยว 1 สาขา (**Single Clinic · Staff-only 100%**) เพื่อเชื่อมโยงข้อมูลระหว่าง **เจ้าของ/สัตว์เลี้ยง (Domain 01)**, **เวลาทำการและตารางเวรสัตวแพทย์ (Domain 00 & 06)**, **คิวตรวจรายวัน (Domain 02: `/queue`)** และ **คำสั่งนัดติดตามผล/สมุดวัคซีนจากห้องตรวจ (Domain 03)**

### ขอบเขตที่ตกลงร่วมกัน (Agreed Scope)
1. **ความกว้างเต็มจอแบบเดียวกับหน้า Queue:** ใช้โครงสร้าง `AppDashboardRoot` แบบเต็มความกว้าง (`max-w-full min-w-0`) เพื่อรองรับปฏิทินหลายคอลัมน์ (Multi-Vet Columns) และตารางรายการขนาดใหญ่
2. **Primary View Tabs `[ ปฏิทิน | รายการ ]`:**
   - **แท็บ `ปฏิทิน` (ค่าเริ่มต้น):** นำแนวคิด iPadOS/macOS Calendar มาประยุกต์เข้ากับระบบคลินิก โดยมี Persistent Calendar Sidebar ด้านซ้าย (`256px` บน Desktop / Drawer บน Mobile) + มุมมองย่อย `[ วัน | สัปดาห์ | เดือน ]` (ค่าเริ่มต้นที่ **วัน (Day)** แบบ Multi-Vet Columns) + Drag & Drop เลื่อนนัดบนตารางเวลา
   - **แท็บ `รายการ`:** แสดงผลแบบ `AppDataTable` (Desktop) / Card List (Mobile) พร้อม **Search Toolbar เต็มรูปแบบเฉพาะในแท็บนี้เท่านั้น** (ค่าเริ่มต้นแสดงช่วง `7 วันข้างหน้า`)
3. **Header Actions & Operational Sheets (ครบวงจร Domain 02 + Domain 03):**
   - **คิวติดตามนัดซ้ำ & วัคซีน (Recall Sheet):** รวมรายการ `clinical.follow_ups` (`PENDING`) และ `clinical.vaccination_plans` (`DUE`, `OVERDUE`, `PLANNED`) เพื่อโทรติดตามและกดสร้างนัดหมายล่วงหน้าได้ทันที
   - **บล็อกเวลาสัตวแพทย์ (`appointment.veterinarian_schedule_exceptions`):** จัดการช่วงกันเวลาผ่าตัด, กันเวลาฉุกเฉิน, เวลาพัก, งดรับนัดชั่วคราว และเปิดรับนัดเพิ่มพิเศษ
   - **สร้างนัดหมายใหม่ (Booking Sheet):** จองนัดล่วงหน้าพร้อมตรวจเวลาทำการ, วันปิดคลินิก, ตารางเวร, วันลา, บล็อกเวลา และนัดซ้อน (ทั้งฝั่งสัตวแพทย์และฝั่งสัตว์เลี้ยง)
4. **Data Layer Strategy (Frontend-First Interactive Mock + Shared Core Foundation):**
   - Phase 1 แยก Domain 00 ออกเป็น Shared Core Contract (`src/shared/schemas/core.schema.ts`) และ Shared Cache Layer (`src/client/caches/core/**`) ตาม `docs/Database/00.core.md` (11 หมวดบริการมาตรฐาน, รายการบริการพร้อม `metadata` ชนิดสัตว์, ราคาอ้างอิง `service_prices`, เวลาทำการ และวันปิดคลินิก) พร้อมรองรับการสร้างหมวด/บริการเพิ่มเติมแบบ Inline เพื่อเป็นสารตั้งต้นกลางก่อนต่อ API จริงจาก `vet-clinic-server`
   - สร้าง `src/shared/schemas/appointments.schema.ts` เป็น Single Source of Truth สำหรับ Domain 02 (`SCHEMA-01`–`SCHEMA-04`) และพัฒนา `src/client/features/appointments/**` บน **Interactive Mock Engine** (แนวทางเดียวกับ `src/client/features/queue/`) เพื่อให้ทดสอบ UX ปฏิทิน, Drag & Drop, Conflict Check, PDPA Reminder, Check-in และ Recall ได้ครบสมบูรณ์ก่อนต่อ API จริง
   - ยังไม่สร้าง `src/server/**`, `src/server-functions/**` และหน้า Settings UI (`/settings`) ในเฟสนี้จนกว่า Backend OpenAPI Specification จะพร้อม

---

## 2. การแมป Business Domain และตารางฐานข้อมูล (SSOT Mapping)

### 2.1 ตารางข้อมูลที่ใช้งานและขอบเขตความเป็นเจ้าของ

| Domain | ตาราง / แหล่งข้อมูล (SSOT) | บทบาทในหน้า `/appointments` | สิทธิ์การใช้งานในโมดูลนี้ |
| :--- | :--- | :--- | :--- |
| **Domain 02** | `appointment.appointments` | ข้อมูลหลักใบนัดหมาย (`APT-{YYYY}{MM}-[A-Z]{2}{NNNN}`), สถานะยืนยัน, เลื่อนนัด (`rescheduled_from_appointment_id`), ยกเลิก, No-Show | Read / Create / Update / State Transition |
| **Domain 02** | `appointment.appointment_services` | รายการบริการที่จองใต้ใบนัด พร้อม Snapshot ชื่อ รหัส และระยะเวลา (`duration_minutes`) | Read / Write (ผูกกับใบนัด) |
| **Domain 02** | `appointment.veterinarian_schedule_exceptions` | ช่วงบล็อกเวลาพิเศษ/เปิดรับนัดเสริมของสัตวแพทย์รายวัน (`ACTIVE` / `CANCELLED`) | Read / Create / Update / Cancel |
| **Domain 02** | `appointment.appointment_reminders` | ประวัติแจ้งเตือนและติดตามยืนยันนัด (`PHONE`, `LINE_OA`, `SMS`, `EMAIL`) และผลลัพธ์ (`BLOCKED_NO_CONSENT`, ฯลฯ) | Read / Create (บันทึกผล/จำลองการส่ง) |
| **Domain 02** | `appointment.queue_entries` | บัตรคิวรายวัน (`Q-{NNN}`) เมื่อกด **เช็คอินเข้าคิว** ในวันนัดหมาย | Create on Check-in / Read status |
| **Domain 00** | `core.clinic_business_hours` | ช่วงเวลาเปิด-ปิดทำการปกติของคลินิก (`day_of_week` 1–7, รองรับหลาย `session_number` ต่อวัน) | Read-only (Overlay + Availability Check) |
| **Domain 00** | `core.clinic_closures` | วันหยุดนักขัตฤกษ์/วันปิดทำการพิเศษ (`status IN ('SCHEDULED', 'ACTIVE')`) | Read-only (Overlay + Booking Guard) |
| **Domain 00** | `core.service_catalogs` | รายการบริการกลางที่ `status = 'ACTIVE'` และ `default_duration_minutes` / buffer | Read-only (Service Picker) |
| **Domain 01** | `owner.owners`, `owner.pets` | ข้อมูลเจ้าของ สัตว์เลี้ยง (ห้ามจองให้สัตว์ `DECEASED` หรือเจ้าของที่ `deleted_at IS NOT NULL`) และ `temperament` | Read + Create via `OwnerFormDialog` / `PetFormDialog` |
| **Domain 01** | `owner.owner_consents` | ความยินยอม PDPA ล่าสุดประเภท `APPOINTMENT` (`is_granted`) | Read-only (PDPA Enforcement Guard) |
| **Domain 03** | `clinical.follow_ups` | นัดติดตามผลจากห้องตรวจ (`status = 'PENDING'`, `recommended_date`, `linked_appointment_id`) | Read / Link on Booking / Mark Scheduled |
| **Domain 03** | `clinical.vaccination_plans` | แผนวัคซีน/ถ่ายพยาธิ/ป้องกันปรสิต (`PLANNED`, `DUE`, `OVERDUE`, `SKIPPED`, `COMPLETED`) | Read / Link on Booking / Skip (`SKIPPED`) |
| **Domain 06** | `staff.employees` | รายชื่อสัตวแพทย์ (`role IN ('VETERINARIAN', 'CLINIC_OWNER')` และ `status = 'ACTIVE'`) | Read-only (Columns, Filters, Assignment) |
| **Domain 06** | `staff.work_schedules` | ตารางเวรปกติ (`RECURRING_WEEKLY`, `SPECIFIC_DATE`) ของสัตวแพทย์ | Read-only (Availability Layer) |
| **Domain 06** | `staff.staff_leaves` | วันลาที่ได้รับอนุมัติ (`leave_status = 'APPROVED'`) | Read-only (Block Overlay + Conflict Guard) |

> **ข้อจำกัดตาม Scope คลินิกเดี่ยว:** ไม่มี `branch_id`, ไม่มีห้องตรวจ (`rooms`), ไม่มี Waiting List, ไม่มีบริการที่ไม่ใช่การรักษา (`GROOMING`) และไม่มีการคัดกรอง/วัดสัญญาณชีพ (Vitals) ใน Domain 02 (วัดใน Domain 03 เท่านั้น)

---

## 3. กฎทางธุรกิจและคำแสดงผลภาษาไทยมาตรฐาน (Domain Rules & UI Labels)

คำแสดงผลทั้งหมดต้องตรงตาม `docs/BusinessDomain/02.Appointment_and_Queue_Management.md` และจับคู่กับป้ายสถานะใน `src/client/shared/components/app-badge.tsx`:

### 3.1 ประเภทการนัดหมาย (`appointment_type` — ใช้กำหนดสีหลักบนปฏิทิน)

| Enum Value | ชื่อแสดงผลบน UI | หมวดโทนสี Semantic บนปฏิทิน | ไอคอน Lucide แนะนำ |
| :--- | :--- | :--- | :--- |
| `CONSULTATION` | **ตรวจรักษาทั่วไป** | Info / Blue (`--info`) | `Stethoscope` |
| `HEALTH_CHECK` | **ตรวจสุขภาพ** | Primary / Teal (`--primary`) | `HeartPulse` |
| `VACCINATION` | **ฉีดวัคซีน** | Success / Emerald (`--success`) | `Syringe` |
| `FOLLOW_UP` | **ตรวจติดตามอาการ** | Primary / Teal (`--primary` soft) | `CalendarCheck` |
| `MEDICAL_TREATMENT` | **รับการรักษาต่อเนื่อง** | Warning / Amber (`--warning`) | `Activity` |
| `SURGERY` | **ผ่าตัด** | Destructive / Rose-Red (`--destructive`) | `Scissors` (หรือ `ShieldAlert`) |
| `DENTAL` | **ทันตกรรม** | Chart-4 / Teal Deep (`--chart-4`) | `Sparkles` |
| `DIAGNOSTIC` | **ตรวจวิเคราะห์เพิ่มเติม** | Chart-2 / Cyan-Teal (`--chart-2`) | `Microscope` |
| `OTHER` | **บริการอื่น ๆ** | Neutral / Secondary (`--muted-foreground`) | `ClipboardList` |

> **หมายเหตุตาม `CLI-17` & `ux-architect` (`ICON-07`):** ห้ามสร้าง Utility Color Class หรือ Hex เองใน `global.css` ให้ใช้ Semantic CSS Variables (`--primary`, `--info`, `--success`, `--warning`, `--destructive`, `--chart-1..5`, `--muted-foreground`) ร่วมกับไอคอน + ชื่อประเภท + Badge สถานะที่เป็นข้อความเสมอ

### 3.2 สถานะใบนัดหมาย (`booking_status`)

| Enum Value | ชื่อแสดงผลบน UI | Badge Component (`app-badge.tsx`) | Drag & Drop | แก้ไข/เลื่อน/ยกเลิก | เช็คอินเข้าคิว |
| :--- | :--- | :--- | :---: | :---: | :---: |
| `PENDING_CONFIRMATION` | **รอยืนยันนัด** | `WarningBadge` | ได้ | ได้ | ได้ (วันนัด) |
| `CONFIRMED` | **ยืนยันนัดแล้ว** | `InfoBadge` | ได้ | ได้ | ได้ (วันนัด) |
| `CHECKED_IN` | **มาถึงคลินิกแล้ว** | `InfoBadge` | ไม่ได้ | ไม่ได้ (จัดการต่อที่ `/queue`) | เช็คอินแล้ว (`Q-...`) |
| `IN_SERVICE` | **กำลังรับบริการ** | `InfoBadge` | ไม่ได้ | ไม่ได้ (กำลังตรวจใน OPD) | อยู่ในบริการ |
| `COMPLETED` | **เสร็จสิ้น** | `SuccessBadge` | ไม่ได้ | ไม่ได้ | จบงานแล้ว |
| `CANCELLED` | **ยกเลิกนัด** | `NegativeBadge` | ไม่ได้ | ไม่ได้ (อ่านประวัติเหตุผล) | ไม่ได้ |
| `NO_SHOW` | **ไม่มาตามนัด** | `NegativeBadge` | ไม่ได้ | เลื่อนนัดสร้างใบใหม่ได้ | ไม่ได้ |
| `RESCHEDULED` | **เลื่อนนัดแล้ว** | `GhostBadge` | ไม่ได้ | ไม่ได้ (ดูลิงก์ไปยังใบใหม่) | ไม่ได้ |

### 3.3 สถานะการยืนยันนัด (`confirmation_status`)

| Enum Value | ชื่อแสดงผลบน UI | Badge Component | ความหมายหน้างาน |
| :--- | :--- | :--- | :--- |
| `PENDING` | **รอติดต่อยืนยัน** | `WarningBadge` | ยังไม่ได้โทร/ส่งข้อความ หรือรอคำตอบจากเจ้าของ |
| `CONFIRMED` | **ลูกค้ายืนยันมา** | `SuccessBadge` | เจ้าของตอบยืนยันแล้ว (อัปเดต `booking_status` เป็น `CONFIRMED` และประทับ `confirmed_at`) |
| `DECLINED` | **ลูกค้าปฏิเสธนัด** | `NegativeBadge` | เจ้าของแจ้งไม่สะดวก (แนะนำปุ่มลัด "เลื่อนนัด" หรือ "ยกเลิกนัด" ทันที) |
| `NO_RESPONSE` | **ติดต่อไม่ได้** | `GhostBadge` | โทร/ทักแล้วยังไม่รับสายหรือยังไม่ตอบ |

### 3.4 ประเภทบล็อกเวลาพิเศษสัตวแพทย์ (`exception_type`)

| Enum Value | ชื่อแสดงผลบน UI | ผลต่อสล็อตเวลา | สิทธิ์การสร้าง/ยกเลิก |
| :--- | :--- | :--- | :--- |
| `SURGERY_BLOCK` | **กันเวลาผ่าตัด** | บล็อกไม่ให้จองนัดทั่วไปทับ | `RECEPTIONIST`, `VETERINARIAN` (เฉพาะตนเอง), `CLINIC_OWNER` |
| `EMERGENCY_BUFFER` | **กันเวลาฉุกเฉิน** | สำรองช่วงเวลาไว้รับเคสฉุกเฉิน | `RECEPTIONIST`, `VETERINARIAN` (เฉพาะตนเอง), `CLINIC_OWNER` |
| `BREAK` | **เวลาพัก** | ช่วงพักรับประทานอาหาร/พักเบรก | `RECEPTIONIST`, `VETERINARIAN` (เฉพาะตนเอง), `CLINIC_OWNER` |
| `NO_BOOKING_SLOT` | **งดรับนัดชั่วคราว** | ปิดรับนัด (เช่น ประชุม/สรุปเวชระเบียน) | `RECEPTIONIST`, `VETERINARIAN` (เฉพาะตนเอง), `CLINIC_OWNER` |
| `EXTRA_OPEN_SLOT` | **เปิดรับนัดเพิ่มพิเศษ** | **เปิด** ช่วงเวลาตรวจเพิ่มนอกเหนือ `work_schedules` ปกติ (แต่ยังอยู่ใต้เวลาเปิดคลินิก/ไม่ชนวันลา) | `CLINIC_OWNER`, `RECEPTIONIST`, `VETERINARIAN` (เฉพาะตนเอง) |

### 3.5 สถานะการส่งแจ้งเตือน & กฎ PDPA (`appointment_reminders` & `owner_consents`)
- ช่องทางที่รองรับ: `PHONE` (**โทรศัพท์**), `LINE_OA` (**ไลน์คลินิก**), `SMS` (**ข้อความสั้น**), `EMAIL` (**อีเมล**)
- สถานะ: `PENDING` (`WarningBadge` **รอส่ง**), `SENT` (`InfoBadge` **ส่งออกแล้ว**), `DELIVERED` (`SuccessBadge` **ส่งถึงผู้รับแล้ว**), `FAILED` (`NegativeBadge` **ส่งไม่สำเร็จ**), `CANCELLED` (`GhostBadge` **ยกเลิกการส่ง**), `BLOCKED_NO_CONSENT` (`GhostBadge` **ระงับส่งเนื่องจากไม่ยินยอม**)
- **กฎ PDPA (`APPOINTMENT` Consent):**
  - ตรวจสอบ `owner.owner_consents` ล่าสุดของ `consent_type = 'APPOINTMENT'` (`is_granted`)
  - หาก `is_granted = FALSE`:
    1. แสดงป้ายแจ้งเตือนชัดเจนใน Appointment Detail Sheet และ Recall Sheet ว่าเจ้าของไม่ได้ให้ความยินยอมรับแจ้งเตือนอัตโนมัติ
    2. **ห้ามส่ง** ข้อความอัตโนมัติ/ดิจิทัล (`LINE_OA`, `SMS`, `EMAIL`) — หากระบบสร้างคิวแจ้งเตือนอัตโนมัติจะถูกบันทึกเป็น `BLOCKED_NO_CONSENT` ทันที
    3. **อนุญาต** ให้เจ้าหน้าที่บันทึกผลการโทรแจ้งเตือน/ยืนยันนัดด้วยตนเองผ่านช่องทาง `PHONE` ได้ตามปกติ (บันทึกประวัติ Log เพื่อติดตามงานหน้าเคาน์เตอร์)

---

## 4. State Machine & กฎความถูกต้อง (Invariants)

```mermaid
stateDiagram-v2
    [*] --> PENDING_CONFIRMATION: จองนัดใหม่
    PENDING_CONFIRMATION --> CONFIRMED: เจ้าของยืนยัน / กดยืนยัน
    PENDING_CONFIRMATION --> CHECKED_IN: มาถึงคลินิกในวันนัด (สร้าง Q-NNN)
    CONFIRMED --> CHECKED_IN: มาถึงคลินิกในวันนัด (สร้าง Q-NNN)
    PENDING_CONFIRMATION --> RESCHEDULED: เลื่อนนัด (สร้าง APT ใหม่เชื่อมใบเดิม)
    CONFIRMED --> RESCHEDULED: เลื่อนนัด (สร้าง APT ใหม่เชื่อมใบเดิม)
    PENDING_CONFIRMATION --> CANCELLED: ยกเลิก (ระบุประเภท+เหตุผล)
    CONFIRMED --> CANCELLED: ยกเลิก (ระบุประเภท+เหตุผล)
    PENDING_CONFIRMATION --> NO_SHOW: เลยเวลานัด + ช่วงผ่อนผัน
    CONFIRMED --> NO_SHOW: เลยเวลานัด + ช่วงผ่อนผัน
    NO_SHOW --> RESCHEDULED: ติดตามแล้วขอนัดวันใหม่
    CHECKED_IN --> IN_SERVICE: เปิด Encounter ใน /queue หรือ Domain 03
    IN_SERVICE --> COMPLETED: ปิดเคสตรวจและจบคิว
```

### กฎความพร้อมของช่วงเวลา (Availability & Conflict Pipeline — 8 ขั้นตอน)
ใช้สมการตรวจสอบชุดเดียวกันทั้งตอน **แรเงาปฏิทิน**, **ลากวาง (Drag & Drop)** และ **บันทึกฟอร์มจอง/เลื่อนนัด**:
1. **สถานะเจ้าของและสัตว์เลี้ยง:** `owner.deletedAt === null`, `pet.deletedAt === null`, `pet.ownerId === owner.ownerId` และ `pet.status !== "DECEASED"`
2. **ช่วงเวลาต้องถูกต้อง:** `scheduledEndAt > scheduledStartAt` และอยู่ในวันเดียวกับ `appointmentDate` (โซนเวลา `Asia/Bangkok`)
3. **เวลาเปิด-ปิดทำการคลินิก:** ต้องอยู่ในช่วง `ACTIVE` ของ `core.clinic_business_hours` สำหรับ `day_of_week` นั้น
4. **วันปิดทำการคลินิก:** ต้องไม่ทับซ้อน `core.clinic_closures` ที่มี `status IN ('SCHEDULED', 'ACTIVE')`
5. **ความพร้อมของสัตวแพทย์ (กรณีระบุ `veterinarianId`):**
   - ต้องมีเวรทำงานในช่วงนั้นจาก `staff.work_schedules` (`RECURRING_WEEKLY` หรือ `SPECIFIC_DATE` ที่ `ACTIVE`) **หรือ** มี `appointment.veterinarian_schedule_exceptions` ประเภท `EXTRA_OPEN_SLOT` (`ACTIVE`)
   - ต้องไม่ทับซ้อน `staff.staff_leaves` ที่ `leave_status = 'APPROVED'`
   - ต้องไม่ทับซ้อน `appointment.veterinarian_schedule_exceptions` ประเภท `SURGERY_BLOCK`, `EMERGENCY_BUFFER`, `BREAK`, `NO_BOOKING_SLOT` ที่มี `status = 'ACTIVE'`
6. **ห้ามนัดซ้อนฝั่งสัตวแพทย์:** สัตวแพทย์ท่านเดียวกันต้องไม่มีนัดหมายอื่นที่ Active (`PENDING_CONFIRMATION`, `CONFIRMED`, `CHECKED_IN`, `IN_SERVICE`) ทับช่วงเวลา (ยกเว้นรายการตัวเองกรณีแก้ไข/เลื่อนรายการเดิม)
7. **ห้ามนัดซ้อนฝั่งสัตว์เลี้ยง:** สัตว์เลี้ยงตัวเดียวกัน (`pet_id`) ต้องไม่มีนัดหมายอื่นที่ Active ทับช่วงเวลาเดียวกัน
8. **การเลื่อนนัด:** ห้ามแก้เวลาทับแถวเดิมโดยไม่สร้างประวัติ — ต้องเปลี่ยนใบนัดเดิมเป็น `RESCHEDULED` และสร้างใบนัดใหม่พร้อม `rescheduled_from_appointment_id = oldAppointment.appointmentId` (การแก้เฉพาะบริการ/สัตวแพทย์/หมายเหตุโดยไม่เปลี่ยนวันเวลายังทำบนใบเดิมได้เมื่อสถานะเป็น `PENDING_CONFIRMATION` หรือ `CONFIRMED`)

---

## 5. สิทธิ์การใช้งานตามบทบาท (`3 + 1` Roles)

| บทบาท | ดูปฏิทิน/รายการ | สร้าง/แก้/เลื่อน/ยกเลิกนัด | เช็คอิน & No-Show | จัดการบล็อกเวลาสัตวแพทย์ | Recall & แจ้งเตือน |
| :--- | :---: | :---: | :---: | :---: | :---: |
| `RECEPTIONIST` (**เจ้าหน้าที่หน้าเคาน์เตอร์**) | ทุกหมอ | ได้ทั้งหมด | ได้ | ได้ทุกหมอ (ช่วยจัดการหน้าเคาน์เตอร์) | ได้ทั้งหมด |
| `VET_ASSISTANT` (**ผู้ช่วยสัตวแพทย์**) | ทุกหมอ | ดู/ประสานงาน (สิทธิ์จำกัดแก้เฉพาะรายการที่ได้รับมอบหมายหรือตามนโยบายคลินิก) | ช่วยประสาน/ดูคิว | ดู (Read-only) | ดูรายชื่อติดตาม |
| `VETERINARIAN` (**สัตวแพทย์**) | ทุกหมอ (ไฮไลต์ของตน) | แก้นัด/บันทึกความเห็นของตนเอง | ดูสถานะคิว | **สร้าง/ยกเลิกเฉพาะของตนเอง** | ดูและส่งต่อให้เคาน์เตอร์นัด |
| `CLINIC_OWNER` (**เจ้าของคลินิก — Super Admin**) | ทุกหมอ | ได้ 100% | ได้ 100% | ได้ 100% ทุกหมอ | ได้ 100% |

> ใน Phase 1 (Interactive Mock) ให้จำลองบทบาทตั้งต้นเป็น `RECEPTIONIST` หรือ `CLINIC_OWNER` พร้อมตัวสลับ Role Preview (หรืออ้างอิงสิทธิ์จาก mock actor ในรูปแบบเดียวกับ `Queue`) เพื่อทดสอบเงื่อนไขสิทธิ์ได้ชัดเจน
