# 03 — สเปกฐานข้อมูล Use Cases และ REST API สำหรับทีม Backend (Domain 02)

> [!NOTE]
> **อัปเดตล่าสุด (ถอดระบบ Queue):** ระบบยกเลิกหน้า `/queues`, ตาราง `appointment.queue_entries`, บัตรคิว `Q-xxx` และสถานะ `CHECKED_IN` แล้ว โดยรวม Flow เข้าหน้า `/appointments` (ปุ่ม "นัดหมายวันนี้" และ Split Button "สร้างนัดหมายใหม่ ▾" → Walk-in / รับเคสฉุกเฉินด่วน) และใช้ 4 ขั้นตอน `จองนัด → ยืนยันนัด → เข้าตรวจ → ปิดเคส` เชื่อมตรงกับ `Encounter` ดูสเปกล่าสุดที่ [02.Appointment_Management.md](../BusinessDomain/02.Appointment_Management.md) และ [02.appointment.md](../Database/02.appointment.md)

> **มาตรฐานการออกแบบ API (อ้างอิงจาก `vet-clinic-server` Domain 01 OpenAPI Spec):**
> - **Protocol & Path:** `REST JSON` ภายใต้ `/api/v1/*`, ใช้ชื่อฟิลด์ `snake_case` ทั้ง Request/Response
> - **Authentication & RBAC:** ตรวจสอบ Cookie `session_id` (`401 Unauthorized`) และสิทธิ์บทบาท (`403 Forbidden` — Solo-Vet ใช้บัญชี `CLINIC_OWNER` ที่มีสิทธิ์ 100%)
> - **Error Envelope:** ใช้โครงสร้าง `{ "error_message": "..." }` (`400` Wire Schema, `404` Not Found, `409` Conflict / State Clash, `422` Domain Validation / Invalid Ref)
> - **Transaction & Timezone:** Read Queries ใช้ `db.ro` (รองรับ `AbortSignal`), Write Use Cases รันใน Single Atomic Transaction `uow.run(db.rw)` พร้อม `FOR UPDATE` / `FOR KEY SHARE` และคำนวณวัน-เดือน-เวลาทั้งหมดในเขตเวลา **`Asia/Bangkok`**

---

## 1. Step 0: การปรับแก้ Database Schema Domain 02 & ข้อมูลตั้งต้น (Prerequisites)

### 1.1 รายการ Database Schema Domain 02 (ตรงกับ [`02.appointment.md`](../Database/02.appointment.md) ที่อัปเดตแล้ว)

ให้สร้าง Migration ทั้ง 5 ตารางใน Schema `appointment` พร้อมกันใน Step 0 โดยอ้างอิงสเปกใน [`02.appointment.md`](../Database/02.appointment.md) (อัปเดตให้ตรงตามข้อตกลง **DEC-07** แล้ว) ดังนี้:

| ตาราง | รายละเอียด Schema ตามข้อตกลง DEC-06 / DEC-07 | เหตุผลและข้อกำหนด PostgreSQL |
| :--- | :--- | :--- |
| **`appointment.appointments`** | ใช้ `appointment_type` ENUM **12 ค่า** แยกจาก `core.service_categories.category_code` | ตรงกับ `appointmentTypeSchema` (`CONSULTATION`, `HEALTH_CHECK`, `VACCINATION`, `FOLLOW_UP`, `MEDICAL_TREATMENT`, `SURGERY`, `DENTAL`, `LABORATORY`, `DIAGNOSTIC`, `PREVENTIVE_CARE`, `WOUND_CARE`, `OTHER`) — **คงแยกจาก `category_code` (D00)** เพื่อรองรับ `FOLLOW_UP` (Visit Intent), 1 นัดหลายหมวดบริการ, และกฎ `SURGERY_BLOCK`/สีปฏิทินโดยไม่ต้อง Join ข้ามโดเมน *(ดูรายละเอียดใน [`02.appointment.md`](../Database/02.appointment.md) และ [`01-cross-domain-boundary-map.md` §3 ข้อ 9](./01-cross-domain-boundary-map.md))* |
| **`appointment.queue_entries`** | 1. ปรับ `queue_status` ENUM เหลือ **5 ค่า** (ตัด `'SKIPPED'` ออก)<br>2. **เพิ่มคอลัมน์ `cancellation_reason TEXT NULL`**<br>3. **เพิ่ม Partial UNIQUE Index `uniq_queue_active_pet`** | 1. ตรงตาม `queueStatusSchema` (`WAITING`, `IN_SERVICE`, `ON_HOLD`, `COMPLETED`, `CANCELLED`)<br>2. ใช้เก็บเหตุผลเมื่อ `queue_status = 'CANCELLED'` พร้อม `CHECK (queue_status <> 'CANCELLED' OR (cancellation_reason IS NOT NULL AND length(btrim(cancellation_reason)) > 0))`<br>3. `CREATE UNIQUE INDEX uniq_queue_active_pet ON appointment.queue_entries (pet_id) WHERE queue_status IN ('WAITING', 'IN_SERVICE', 'ON_HOLD');` ป้องกันสัตว์ตัวเดียวกันมีคิวค้างพร้อมกัน 2 ใบ |
| **`appointment.appointment_reminders`** | ปรับ `channel` ENUM เหลือ **2 ค่า**: `'PHONE'`, `'LINE_OA'` | ตัด `'SMS'` และ `'EMAIL'` ออกตามข้อตกลง **DEC-06** *(หากไม่ต้องการแก้ ENUM Type ในอนาคต ให้บังคับ Allow-list ในชั้น Backend Validation เป็น `['PHONE', 'LINE_OA']`)* |
| **`appointment.appointments` & `queue_entries`** | คำนวณ **`registration_completeness`** แบบ Dynamic จาก D01 | **ไม่เพิ่มคอลัมน์ใน D02** — Backend Query JOIN กับ `owner.owners`, `owner.owner_addresses`, `owner.owner_consents`: ถือว่า `'EMERGENCY_MINIMAL'` เมื่อ `o.tax_id IS NULL` หรือไม่มี `RESIDENTIAL` address ที่ active หรือไม่มี `owner_consents` ประเภท `'PRIVACY_POLICY'` ที่ `is_granted = TRUE` |

> **หมายเหตุสำคัญต่อ Domain 01 (`emergency-registrations`):** ปัจจุบัน `POST /api/v1/emergency-registrations` บันทึก `owners.tax_id = NULL`, 0 addresses และ 0 `owner_consents` (รวมถึงยังไม่บันทึก `PRIVACY_POLICY`) จึงส่งผลให้เงื่อนไข Dynamic ข้างต้นตรวจจับเคสฉุกเฉินได้ถูกต้องอัตโนมัติ แต่อนาคตทีม D01 ควรพิจารณาเพิ่มการรับ/บันทึก verbal `PRIVACY_POLICY` consent และอัปเดต [`01.owner_and_pet.md`](../Database/01.owner_and_pet.md) ให้ตรงกัน

---

### 1.2 ข้อมูล Seed ตั้งต้นสำหรับ Domain 00 & Domain 06 (Step 0)

| ตาราง (Domain) | ข้อมูลที่ต้อง Seed ใน Migration/Seed Script | รายละเอียดอ้างอิง |
| :--- | :--- | :--- |
| **`core.clinic_profile`** (D00) | 1 แถว (`clinic_profile_id = 1`) | `timezone = 'Asia/Bangkok'`, `currency_code = 'THB'` |
| **`core.clinic_business_hours`** (D00) | 7 แถว (`day_of_week = 1..7`, `status = 'ACTIVE'`) | จันทร์–เสาร์ `09:00`–`20:00`, อาทิตย์ `09:00`–`18:00` (ตาม `core.mock-seed.ts`) |
| **`core.service_categories`** (D00) | **11 หมวดมาตรฐาน** | `CONSULTATION`, `HEALTH_CHECK`, `VACCINATION`, `WOUND_CARE`, `MEDICAL_TREATMENT`, `SURGERY`, `DENTAL`, `LABORATORY`, `DIAGNOSTIC_IMAGING`, `PREVENTIVE_CARE`, `OTHER_SERVICES` |
| **`core.service_catalogs`** (D00) | **24 บริการมาตรฐาน** (`status = 'ACTIVE'`) | พร้อม `default_duration_minutes`, `pre_buffer_minutes`, `post_buffer_minutes`, `requires_veterinarian`, `metadata` (ชนิดสัตว์ที่ใช้ได้) |
| **`staff.employees`** (D06) | อย่างน้อย **1 บัญชีหลัก (`CLINIC_OWNER`)** | เช่น `EMP-202612-AA0001` (น.สพ. สมศักดิ์ ใจดี, `role = 'CLINIC_OWNER'`, `status = 'ACTIVE'`) |
| **`staff.vet_licenses`** (D06) | 1 ใบอนุญาต (`ACTIVE`) | ผูกกับ `CLINIC_OWNER` เพื่อรองรับการตรวจสอบสิทธิ์ตรวจรักษา |
| **`staff.work_schedules`** (D06) | 7 แถว (`RECURRING_WEEKLY`, `day_of_week = 1..7`) | จันทร์–เสาร์ `09:00`–`20:00`, อาทิตย์ `09:00`–`18:00` สอดคล้องเวลาคลินิก |

---

### 1.3 Step 0: Read-Only Prerequisite APIs (`UC-PRE-01` ถึง `UC-PRE-04`)

| Use Case | Endpoint | Input (Query) | Output หลัก (`200 OK`) | หมายเหตุ |
| :--- | :--- | :--- | :--- | :--- |
| **`UC-PRE-01`** | `GET /api/v1/clinic/schedule-config` | optional `date_from`, `date_to` | `{ business_hours: [...], closures: [...] }` | ดึงเฉพาะ `business_hours.status = 'ACTIVE'` และ `closures.status IN ('SCHEDULED', 'ACTIVE', 'COMPLETED', 'CANCELLED')` |
| **`UC-PRE-02`** | `GET /api/v1/clinic-settings/service-categories` | None (ไม่มี `?is_active`) | `{ service_categories: [{ ...root, subcategories: [...] }] }` (2-level nested tree) | เรียงตาม `display_order ASC, id ASC` ทั้ง 2 ระดับ; ใช้ `is_custom` / `code` (nullable); ลบหมวดย่อยที่ไม่มีบริการผูกผ่าน `DELETE /{id}` |
| **`UC-PRE-03`** | `GET /api/v1/clinic-settings/service-catalogs` | optional `category_id`, `status` (`DRAFT`/`ACTIVE`/`SUSPENDED`/`DISCONTINUED`) | `{ service_catalogs: [...] }` (พร้อม `category_code` nullable) | เรียงตาม `id ASC` (ไม่มี `display_order`); ใช้ `service_duration_minutes` (`1..480`) |
| **`UC-PRE-04`** | `GET /api/v1/veterinarians/schedule-roster` | optional `date_from`, `date_to` | `{ veterinarians: [...], work_schedules: [...], approved_leaves: [...] }` | กรอง `employees` เฉพาะ `role IN ('VETERINARIAN', 'CLINIC_OWNER') AND status = 'ACTIVE' AND deleted_at IS NULL`; **ซ่อน `password_hash` เด็ดขาด**; คืน `staff_leaves` เฉพาะ `leave_status = 'APPROVED'` |

---

## 2. Phase 1: Queue Mode APIs (`UC-Q01` ถึง `UC-Q07`)

> **ขอบเขต Phase 1:** ทำงานแบบ **Standalone D02** (ยังไม่มี `clinical.encounters` และ `billing.invoices`) พร้อมรองรับ Flow เคสฉุกเฉินร่วมกับ Domain 01

### ตารางสรุป Use Cases ฝั่ง Queue

| Use Case | Method & Endpoint | Input หลัก | ตาราง DB ที่อ่าน/เขียน | สถานะ |
| :--- | :--- | :--- | :--- | :--- |
| **`UC-Q01`** | `GET /api/v1/queues/board` | `queue_date` (default วันนี้ `Asia/Bangkok`) | **R:** `queue_entries`, `appointments`, `appointment_services`, `owners`, `owner_addresses`, `owner_consents`, `pets`, `species`, `breeds`, `employees` | Query |
| **`UC-Q02`** | `POST /api/v1/queues/walk-in` | `owner_id`, `pet_id`, `priority_level`, `visit_reason`, `veterinarian_id?`, `notes?` | **R:** `owners`, `pets`, `appointments`, `employees`<br>**W:** `queue_entries` | Command |
| **`UC-Q03`** | *(Composite)* `POST /api/v1/emergency-registrations` [D01] → `UC-Q02` (`priority_level='EMERGENCY'`) | ข้อมูลฉุกเฉิน 5 ฟิลด์ [D01] + `visit_reason` [D02] | **W (Step 1 D01):** `owners`, `pets`<br>**W (Step 2 D02):** `queue_entries` | Hybrid Flow |
| **`UC-Q04`** | `POST /api/v1/queues/check-in` | `appointment_id`, `priority_level?`, `veterinarian_id?`, `notes?` | **R:** `appointments`, `pets`, `staff_leaves`<br>**W:** `queue_entries`, `appointments` | Command |
| **`UC-Q05`** | `PATCH /api/v1/queues/{queue_entry_id}` | `priority_level`, `veterinarian_id`, `visit_reason`, `notes` | **R/W:** `queue_entries` | Command |
| **`UC-Q06`** | `PATCH /api/v1/queues/{queue_entry_id}/status` | `target_status`, `veterinarian_id?`, `cancellation_reason?` | **R/W:** `queue_entries`, `appointments` | Command |
| **`UC-Q07`** | `POST /api/v1/appointments/{appointment_id}/no-show` | `no_show_notes?` (1..500) | **R/W:** `appointments`, **W:** `core.audit_logs` | Command (Shared) |

---

### รายละเอียด Business Rules & State Machine ของ Queue Mode

#### `UC-Q01`: ดึงกระดานคิวรายวัน (`GET /api/v1/queues/board`)
- คืนข้อมูล `reference_today_iso` (YYYY-MM-DD `Asia/Bangkok`), `vets`, `queue_entries` (สำหรับ `queue_date`, เรียงตาม `EMERGENCY → URGENT → NORMAL` แล้ว `arrived_at ASC, sequence_number ASC`), และ `today_appointments` (นัดที่มี `appointment_date = queue_date`).
- **กฎ Cross-Domain สำหรับข้อมูลที่ยังไม่มี D03:**
  - `linked_encounter`: คืน `null` เสมอใน Phase 1
  - `clinical_safety`: `allergy_assessment_status` และ `condition_assessment_status` **ต้องคืน `'UNASSESSED'`** (ห้ามสมมติว่า `'NO_KNOWN_ALLERGIES'`), แนบข้อความจาก `pets.initial_allergy_history` / `pets.initial_medical_history` และ `pets.temperament`
  - `registration_completeness`: คำนวณ Dynamic จาก D01 (`'COMPLETE'` vs `'EMERGENCY_MINIMAL'`)

#### `UC-Q02` & `UC-Q03`: เปิดคิว Walk-in ปกติและคิวฉุกเฉิน (`POST /api/v1/queues/walk-in`)
1. **Validation (`422` / `409`):**
   - Lock `owners` (`deleted_at IS NULL`) และ `pets` (`deleted_at IS NULL AND owner_id = :owner_id`) → ไม่พบ/ถูกลบ คืน `422`
   - ตรวจ `pets.status`: ถ้าเป็น `'DECEASED'`, `'LOST'`, `'INACTIVE'`, `'TRANSFERRED'` → คืน `422` (`"ไม่สามารถเปิดคิวให้สัตว์เลี้ยงที่มีสถานะนี้ได้"`)
   - ตรวจ `uniq_queue_active_pet`: ถ้าสัตว์มีคิวสถานะ `WAITING | IN_SERVICE | ON_HOLD` อยู่แล้ว → คืน `409 Conflict`
   - ตรวจว่ามีนัดหมายวันนี้ (`appointment_date = TODAY` สถานะ `PENDING_CONFIRMATION | CONFIRMED`) ค้างรอเช็คอินอยู่หรือไม่ → หากมีและเป็น Walk-in ปกติ คืน `409 Conflict` แนะนำให้ใช้ `check-in` แทน *(ยกเว้นกรณี `priority_level = 'EMERGENCY'` ให้อนุญาตเปิดคิวฉุกเฉินได้ทันที)*
2. **Solo-Vet Auto-Default & Sequence Generation (`uow.run`):**
   - ถ้าไม่ส่ง `veterinarian_id` (หรือส่ง `null`): หากระบบมีสัตวแพทย์ Active เพียง 1 ท่าน สามารถ **Auto-default เป็นหมอท่านนั้น** (หรือปล่อย `null` ได้ถ้าระบุ `assign_unassigned = true`)
   - รัน `sequence_number` ต่อวัน (`MAX(sequence_number) + 1` โดยล็อกคิวของ `queue_date` ตาม `Asia/Bangkok` หรือใช้ Daily Sequence Table) → สร้าง `queue_number = 'Q-' || LPAD(seq, 3, '0')`
   - ตั้งค่า `entry_type = 'WALK_IN'`, `queue_status = 'WAITING'`, `arrived_at = NOW()`
3. **Composite Flow ของเคสฉุกเฉิน (`UC-Q03`):**
   - Frontend เรียก Domain 01 `POST /api/v1/emergency-registrations` ก่อน → ได้ `{ owner_id, pet_id }` (หากเบอร์โทรซ้ำ D01 คืน `409` ให้สลับไปใช้ Owner เดิมแทน)
   - จากนั้นเรียก `POST /api/v1/queues/walk-in` ด้วย `{ owner_id, pet_id, priority_level: 'EMERGENCY', visit_reason }` → ได้บัตรคิวฉุกเฉินพร้อม `registration_completeness = 'EMERGENCY_MINIMAL'`

#### `UC-Q04`: เช็คอินนัดหมายเข้าคิว (`POST /api/v1/queues/check-in`)
1. Lock แถว `appointments` (`FOR UPDATE`) → ตรวจสถานะต้องเป็น `'PENDING_CONFIRMATION'` หรือ `'CONFIRMED'` เท่านั้น (ไม่ใช่ `'CHECKED_IN'`, `'CANCELLED'`, `'NO_SHOW'`, `'RESCHEDULED'`)
2. ตรวจวันที่นัดหมาย (`appointment_date = TODAY` ใน `Asia/Bangkok`) หากไม่ใช่วันนี้คืน `422` *(ยกเว้นกรณีมี flag อนุญาตเช็คอินก่อน/หลังวันนัดหากตกลงใช้)*
3. ตรวจ `pets.status = 'ACTIVE'` และไม่ติด `uniq_queue_active_pet` / `uniq_queue_active_appointment`
4. กำหนด `veterinarian_id = COALESCE(:input_vet_id, appointments.veterinarian_id, sole_active_vet_id)` และตรวจว่าหมอท่านนั้นติด `staff_leaves (APPROVED)` อยู่ตอนนี้หรือไม่ (ถ้าติดให้แนบ `warnings` หรือบังคับระบุหมออื่นถ้ามี)
5. Atomic Update & Insert:
   - `INSERT INTO appointment.queue_entries (entry_type = 'APPOINTMENT', appointment_id, ...)`
   - `UPDATE appointment.appointments SET booking_status = 'CHECKED_IN', confirmation_status = 'CONFIRMED', confirmed_at = COALESCE(confirmed_at, NOW()), veterinarian_id = :vet_id`

#### `UC-Q06`: เปลี่ยนสถานะคิวแบบ Standalone State Machine (`PATCH /api/v1/queues/{queue_entry_id}/status`)

```mermaid
stateDiagram-v2
    [*] --> WAITING : Walk-in / Check-in
    WAITING --> IN_SERVICE : ส่งเข้าตรวจ (ต้องมี veterinarian_id)
    WAITING --> ON_HOLD : พักคิวรอผล/ธุระ
    WAITING --> CANCELLED : ยกเลิกคิว (ต้องระบุ cancellation_reason)

    IN_SERVICE --> ON_HOLD : รอผลตรวจ/พักรอ
    IN_SERVICE --> WAITING : ส่งกลับคิวรอ
    IN_SERVICE --> COMPLETED : ปิดเคส (Standalone)

    ON_HOLD --> IN_SERVICE : กลับเข้าห้องตรวจ
    ON_HOLD --> WAITING : กลับคิวรอ
    ON_HOLD --> COMPLETED : ปิดเคส
    ON_HOLD --> CANCELLED : ยกเลิกคิว (ต้องระบุ cancellation_reason)

    COMPLETED --> IN_SERVICE : นำกลับเข้าตรวจอีกครั้ง
    CANCELLED --> WAITING : กู้คืนกลับคิวรอ (ตรวจ uniq_queue_active_pet)
```

- **กฎสำคัญของการเปลี่ยนสถานะและผลข้างเคียงต่อ `appointments`:**
  1. เข้า **`IN_SERVICE`**: ต้องมี `veterinarian_id` (`NOT NULL`, หากไม่มีคืน `422`); บันทึก `service_started_at = COALESCE(service_started_at, NOW())`, `completed_at = NULL`; หากมี `appointment_id` อัปเดต `appointments.booking_status = 'IN_SERVICE'`
  2. เข้า **`ON_HOLD`**: ล้าง `completed_at = NULL`; หากมี `appointment_id` คง `appointments.booking_status = 'IN_SERVICE'`
  3. เข้า **`COMPLETED`**: บันทึก `completed_at = NOW()`; หากมี `appointment_id` อัปเดต `appointments.booking_status = 'COMPLETED'`
  4. เข้า **`CANCELLED`**: บังคับ `cancellation_reason` non-empty (`422`); บันทึก `completed_at = NULL`; **กฎคืนสถานะนัด (`J-06 §6.3`):**
     - ถ้า `entry_type = 'APPOINTMENT'` และคิวยังไม่เคยเข้าห้องตรวจ (`service_started_at IS NULL` — คือเช็คอินผิดคน/เปลี่ยนใจก่อนตรวจ) ให้คืน `appointments.booking_status = 'CONFIRMED'` (เพื่อให้เช็คอินใหม่ได้ตาม Partial Index `WHERE queue_status <> 'CANCELLED'`)
     - ถ้าเคยเข้าตรวจแล้ว (`service_started_at IS NOT NULL`) ให้ปรับ `appointments.booking_status = 'CANCELLED'` พร้อม `cancellation_type = 'OWNER_REQUEST'`
  5. **`CANCELLED → WAITING` (กู้คืนคิว):** ตรวจ `uniq_queue_active_pet` และ `uniq_queue_active_appointment` ก่อน; ล้าง `cancellation_reason = NULL`; ถ้าผูกกับนัดที่ถูกคืนเป็น `CONFIRMED` ให้ปรับกลับเป็น `CHECKED_IN`

---

## 3. Phase 2: Appointment Calendar & Schedule Exceptions (`UC-A01` ถึง `UC-A09`)

### ตารางสรุป Use Cases ฝั่ง Appointment

| Use Case | Method & Endpoint | Input หลัก | ตาราง DB ที่อ่าน/เขียน | Audit Log |
| :--- | :--- | :--- | :--- | :--- |
| **`UC-A01`** | `GET /api/v1/appointments/board` | `date_from`, `date_to` | **R:** `appointments`, `appointment_services`, `veterinarian_schedule_exceptions`, `appointment_reminders`, `queue_entries`, `owners`, `owner_consents`, `pets`, `species`, `breeds`, `employees` | — |
| **`UC-A02`** | `POST /api/v1/appointments` | `owner_id`, `pet_id`, `appointment_type`, `appointment_date`, `scheduled_start_at`, `scheduled_end_at`, `veterinarian_id?`, `appointment_reason`, `booking_channel`, `internal_notes?`, `services[]`, `confirm_immediately` | **R:** D00/D01/D06 + `appointments`<br>**W:** `appointments`, `appointment_services` | `INSERT` |
| **`UC-A03`** | `PUT /api/v1/appointments/{appointment_id}` | `appointment_type`, `veterinarian_id`, `appointment_reason`, `booking_channel`, `internal_notes`, `services[]` | **R:** slot validation<br>**W:** `appointments`, `appointment_services` | **`UPDATE` (บังคับ)** |
| **`UC-A04`** | `PATCH /api/v1/appointments/{appointment_id}/confirmation` | `confirmation_status` | **R/W:** `appointments` | `UPDATE` |
| **`UC-A05`** | `POST /api/v1/appointments/{appointment_id}/reschedule` | `new_appointment_date`, `new_scheduled_start_at`, `new_scheduled_end_at`, `new_veterinarian_id`, `reschedule_notes?`, `reset_confirmation_to_pending`, `send_reminder_update`, `reminder_channel` | **R:** slot validation<br>**W:** `appointments` (UPDATE old + INSERT new), `appointment_services` (copy), *(Phase 3: `appointment_reminders`)* | **`UPDATE`/`INSERT` (บังคับ)** |
| **`UC-A06`** | `PATCH /api/v1/appointments/{appointment_id}/reassign-vet` | `new_veterinarian_id`, `reason?`, `send_notice_if_consented`, `notice_channel` | **R:** slot validation<br>**W:** `appointments`, *(Phase 3: `appointment_reminders`)* | **`UPDATE` (บังคับ)** |
| **`UC-A07`** | `POST /api/v1/appointments/{appointment_id}/cancel` | `cancellation_type`, `cancellation_reason`, `send_cancellation_notice`, `notice_channel` | **W:** `appointments`, `appointment_reminders` (cancel PENDING), *(ยกเลิกคิวถ้า `CHECKED_IN`)*, *(Phase 3: `appointment_reminders`)* | **`CANCEL` (บังคับ)** |
| **`UC-A08`** | `POST /api/v1/veterinarian-schedule-exceptions` | `veterinarian_id`, `exception_type`, `exception_date`, `start_at`, `end_at`, `reason?` | **R:** D00/D06 + `veterinarian_schedule_exceptions` + `appointments`<br>**W:** `veterinarian_schedule_exceptions` | `INSERT` |
| **`UC-A09`** | `PATCH /api/v1/veterinarian-schedule-exceptions/{id}/cancel` | path param `id` | **R/W:** `veterinarian_schedule_exceptions` | `CANCEL` |

---

### กฎการตรวจสอบเวลาว่างแบบ 6 ชั้น (6-Layer Server-Side Slot Availability Engine)

ใช้ร่วมกันใน **`UC-A02` (Create)**, **`UC-A03` (Update Vet)**, **`UC-A05` (Reschedule)**, และ **`UC-A06` (Reassign Vet)** โดยรับช่วงเวลาเป็น `[scheduled_start_at, scheduled_end_at]` และหักออกเฉพาะ `ignore_appointment_id`:

1. **Layer 1 — ข้อมูลสัตว์เลี้ยงและเจ้าของ (`422`):**
   - `owner.owners.deleted_at IS NULL`, `owner.pets.deleted_at IS NULL`, `pets.owner_id = owner_id`
   - ห้าม `pets.status = 'DECEASED'` (และควรเตือน/บล็อก `'TRANSFERRED'`, `'INACTIVE'`, `'LOST'` หากเป็นนัดใหม่)
   - ห้ามช่วงเวลาสิ้นสุด $\le$ เวลาเริ่มต้น
2. **Layer 2 — วันปิดคลินิกและเวลาทำการคลินิก (`core.clinic_closures`, `core.clinic_business_hours`):**
   - ต้องไม่ทับ `clinic_closures` ที่ `status IN ('SCHEDULED', 'ACTIVE')`
   - ช่วงเวลา `[start, end]` ต้องอยู่ภายในอย่างน้อย 1 ช่วงเวลา `ACTIVE` ของ `clinic_business_hours` ที่ตรง `day_of_week` (1..7) และช่วง `effective_from..effective_to`
3. **Layer 3 — ตารางเวรและวันลาของสัตวแพทย์ (`staff.work_schedules`, `staff.staff_leaves`):**
   - *กรณีกำหนด `veterinarian_id`:*
     - ตรวจสอบ `employees.status = 'ACTIVE'` และ `role IN ('VETERINARIAN', 'CLINIC_OWNER')`
     - ต้องไม่ทับ `staff_leaves` ที่ `leave_status = 'APPROVED'`
     - **ลำดับความสำคัญเวร:** ถ้าวันนั้นมี `SPECIFIC_DATE` (`ACTIVE`) ให้ใช้แทน `RECURRING_WEEKLY`; หากนอกเวรปกติจะผ่านได้เฉพาะเมื่ออยู่ในช่วง `veterinarian_schedule_exceptions (exception_type = 'EXTRA_OPEN_SLOT', status = 'ACTIVE')`
   - *กรณี `veterinarian_id IS NULL` (ยังไม่ระบุหมอ — ปิดช่องโหว่ `A-GAP-07`):*
     - **ต้องตรวจสอบ Capacity:** อย่างน้อย 1 สัตวแพทย์ที่ `ACTIVE` ในระบบต้องมีเวลาว่าง (เข้าเวร/มี `EXTRA_OPEN_SLOT`, ไม่ลา, ไม่ติดบล็อกเวลา, และไม่มีนัดซ้อนในช่วงเวลานั้น) — และหาก `service_catalogs.requires_veterinarian = TRUE` ในคลินิก Solo-Vet ให้ **Auto-assign เป็นหมอคนเดียว** หรือตรวจสอบ capacity อย่างเข้มงวด
4. **Layer 4 — ช่วงเวลาพิเศษของสัตวแพทย์ (`appointment.veterinarian_schedule_exceptions`):**
   - ต้องไม่ทับ `SURGERY_BLOCK`, `EMERGENCY_BUFFER`, `BREAK`, `NO_BOOKING_SLOT` ที่ `status = 'ACTIVE'`
   - **ข้อยกเว้นเฉพาะ `SURGERY_BLOCK`:** อนุญาตให้จองนัดหมายที่มี `appointment_type IN ('SURGERY', 'DENTAL')` ลงในช่วง `SURGERY_BLOCK` ได้
5. **Layer 5 — การนัดซ้อนของสัตวแพทย์ (Vet Overlap — `409 Conflict`):**
   - ห้ามนัดซ้อนกับนัดหมายอื่นของหมอคนเดียวกันที่มี `booking_status IN ('PENDING_CONFIRMATION', 'CONFIRMED', 'CHECKED_IN', 'IN_SERVICE')`
   - *หมายเหตุ Buffer:* หากบริการมี `pre_buffer_minutes` / `post_buffer_minutes` ให้คำนวณช่วงกันชนรอบเวลาบริการหรือขยายเวลาตามการตั้งค่า
6. **Layer 6 — การนัดซ้อนของสัตว์เลี้ยงตัวเดียวกัน (Pet Overlap — `409 Conflict`):**
   - ห้าม `pet_id` เดียวกันมีนัดหมายที่ active ซ้อนทับในช่วงเวลาเดียวกัน (ไม่ว่าจะเลือกหมอคนใดก็ตาม)

---

### กฎสำคัญเพิ่มเติมของ Phase 2

- **การ Snapshot รายการบริการ (`UC-A02` / `UC-A03`):**
  - Client ส่ง `services: [{ service_catalog_id, duration_minutes?, notes? }]` (อย่างน้อย 1 รายการใน UI; DB รองรับ $\ge 0$ แต่ API `POST /appointments` แนะนำบังคับ $\ge 1$)
  - **Backend ต้องอ่าน `service_code`, `service_name` และค่าเริ่มต้น `default_duration_minutes` จาก `core.service_catalogs` ที่ `status = 'ACTIVE'` เอง** เพื่อบันทึก Snapshot ลง `appointment.appointment_services` (ห้ามเชื่อ `service_code_snapshot`/`service_name_snapshot` ที่ Client ส่งมา)
- **การสร้างรหัส `APT-{YYYY}{MM}-{[A-Z]{2}}{NNNN}`:**
  - ใช้ปี-เดือนปัจจุบันเวลาสร้างในโซนเวลา `Asia/Bangkok` ผ่าน `sequences.nextNumber("APT", monthStartIso)`
- **State Machine Guard สำหรับการแก้ไข/เลื่อน/ยกเลิก/No-Show:**
  - `UC-A03 (Update)` & `UC-A04 (Confirmation)` & `UC-A06 (Reassign Vet)`: อนุญาตเฉพาะเมื่อ `booking_status IN ('PENDING_CONFIRMATION', 'CONFIRMED')`
  - `UC-A05 (Reschedule)`: อนุญาตเมื่อ `booking_status IN ('PENDING_CONFIRMATION', 'CONFIRMED', 'NO_SHOW')`; รายการเดิมเปลี่ยนเป็น `RESCHEDULED` และห้ามเลื่อนซ้ำอีกรอบ (ต้องไปเลื่อนที่ใบใหม่แทน)
  - `UC-A07 (Cancel)`: อนุญาตเมื่อ `booking_status IN ('PENDING_CONFIRMATION', 'CONFIRMED', 'CHECKED_IN')`; หาก `CHECKED_IN` ต้องยกเลิกแถวใน `queue_entries` ที่ผูกอยู่ด้วยใน Transaction เดียวกัน
  - `UC-Q07 (No-Show)`: อนุญาตเมื่อ `booking_status IN ('PENDING_CONFIRMATION', 'CONFIRMED')` เท่านั้น; บันทึก `no_show_marked_at = NOW()` เสมอ
- **กฎสร้างช่วงเวลาพิเศษ (`UC-A08`):**
  - ห้ามชน `clinic_closures`, ห้ามชน `staff_leaves (APPROVED)`, ห้ามซ้อนทับกับ `veterinarian_schedule_exceptions` อื่นที่ `ACTIVE` ของหมอคนเดียวกัน
  - หากเป็น `EXTRA_OPEN_SLOT`: ช่วงเวลาต้องอยู่ใน `core.clinic_business_hours` ของวันนั้น
  - หากเป็น Block Type (`SURGERY_BLOCK`, `EMERGENCY_BUFFER`, `BREAK`, `NO_BOOKING_SLOT`): หากชนกับนัดหมายเดิมที่ active อยู่ (ยกเว้น `SURGERY`/`DENTAL` ใน `SURGERY_BLOCK`) **คืน `409 Conflict` พร้อมรายการ `impacted_appointments`** เพื่อให้หน้าจอพาไปเลื่อน/ยกเลิกนัดเดิมก่อน

---

## 4. Phase 3: Reminders, Impacted Disruption & Cross-Domain Contracts

### 4.1 Phase 3 APIs (`UC-R01` ถึง `UC-R03`)

1. **`UC-R01`: บันทึก/ส่งแจ้งเตือนนัดหมาย (`POST /api/v1/appointments/{appointment_id}/reminders`)**
   - **Input:** `{ reminder_type, channel ('PHONE' | 'LINE_OA'), message_content, scheduled_at? }`
   - **Server Checks (เรียงลำดับ):**
     1. ตรวจ `owner.pets.status`: ถ้าเป็น `'DECEASED'` หรือ `'LOST'` → **ห้ามส่งแจ้งเตือนดิจิทัล** (คืน `422` แจ้งเตือนพนักงานว่าสัตว์สูญหาย/เสียชีวิตแล้ว)
     2. ตรวจ `owner.owner_consents` ล่าสุดของ `owner_id` (`ORDER BY consented_at DESC, consent_id DESC LIMIT 1 WHERE consent_type = 'APPOINTMENT'`):
        - ถ้า `channel = 'LINE_OA'` และ (`is_granted = FALSE` หรือไม่มีแถว Consent): **บันทึกแถวลง `appointment_reminders` ด้วย `delivery_status = 'BLOCKED_NO_CONSENT'`, `sent_at = NULL`, `last_error = 'เจ้าของสัตว์ไม่ได้ให้ความยินยอมรับแจ้งเตือนนัดหมาย'` และส่งคืน `201`** (เพื่อให้ UI แสดงประวัติและแนะนำให้โทรแทน)
        - ถ้า `channel = 'PHONE'` (พนักงานโทรเอง): บันทึก `delivery_status = 'SENT'`, `sent_at = NOW()`, `recipient = owners.phone_no`, `sent_by = current_employee_id`
        - ถ้า `channel = 'LINE_OA'` และยินยอม (`is_granted = TRUE`): ในรอบ D02 บันทึก Log เป็น `delivery_status = 'SENT'` (หรือ `'PENDING'` ตามการทำงาน Manual Log), `recipient = COALESCE(owners.line_id, owners.phone_no)`
   - **Auto-Reminder Hook:** เมื่อเรียก `UC-A05 (Reschedule)` พร้อม `send_reminder_update = true`, `UC-A06 (Reassign)` พร้อม `send_notice_if_consented = true`, หรือ `UC-A07 (Cancel)` พร้อม `send_cancellation_notice = true` ให้สร้างแถว `appointment_reminders` ภายใน Transaction เดียวกันตามกฎ PDPA ข้างต้น

2. **`UC-R02`: ค้นหานัดหมายที่ได้รับผลกระทบ (`GET /api/v1/appointments/impacted`)**
   - Query นัดหมายทั้งหมดที่ `booking_status IN ('PENDING_CONFIRMATION', 'CONFIRMED')` และ `appointment_date >= TODAY` (หรือช่วงวันที่ที่ระบุ) ซึ่งเกิด Collision กับ:
     - `core.clinic_closures` (`SCHEDULED`, `ACTIVE`)
     - `staff.staff_leaves` (`APPROVED`)
     - `appointment.veterinarian_schedule_exceptions` (`ACTIVE`, ไม่ใช่ `EXTRA_OPEN_SLOT` และไม่นับ `SURGERY`/`DENTAL` บน `SURGERY_BLOCK`)
   - คืนค่าพร้อม `cause_type`, `conflict_title`, `owner_appointment_consent` (สำหรับปุ่มกรอง *"ต้องโทรแจ้งเอง"*), และ `available_replacement_vet_count` (ใน Solo-Vet จะคืน `0`)

3. **`UC-R03`: แผนเชื่อมต่อ LINE Messaging API จริง (Post-D02 Technical Roadmap)**
   - **ปัญหาปัจจุบัน:** `owner.owners.line_id` เป็น LINE ID ส่วนตัวของลูกค้า ซึ่ง LINE Messaging API Push Endpoint ไม่รับ
   - **สิ่งที่ต้องทำในเฟส LINE Integration:**
     1. เพิ่มคอลัมน์ `line_user_id VARCHAR(64) NULL` (+ Partial Unique Index) บน `owner.owners` (Domain 01)
     2. สร้าง Endpoint รับ Webhook จาก LINE OA / LIFF เพื่อผูกเบอร์โทรหรือรหัสเจ้าของเข้ากับ `line_user_id` (`Uxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`)
     3. เปลี่ยน Sender Service จาก Manual Log ใน `UC-R01` เป็นการยิง `https://api.line.me/v2/bot/message/push` จริง พร้อมอัปเดต `delivery_status = 'DELIVERED'` / `'FAILED'` + `last_error`

---

### 4.2 Cross-Domain Integration Contracts (เอกสารจุดเชื่อมสำหรับทีม D01 / D03 / D05)

| โดเมนที่เชื่อม | ทิศทาง | สัญญาการเชื่อมต่อระดับ Backend / Transaction |
| :--- | :---: | :--- |
| **Domain 01 (`owner`)** | D01 → D02 | 1. **Soft Delete Owner Guard:** ห้ามลบเจ้าของ (`DELETE /api/v1/owners/{id}`) หากยังมีคิว `WAITING/IN_SERVICE/ON_HOLD` หรือนัด `PENDING_CONFIRMATION/CONFIRMED/CHECKED_IN/IN_SERVICE` ค้างอยู่ (`409 Conflict`)<br>2. **Pet Status = `DECEASED` Cascade (`J-12`):** ใน Transaction เดียวกับ `PATCH /api/v1/pets/{id}` (`DECEASED`) ให้ยกเลิกนัดค้างทั้งหมดเป็น `CANCELLED` (`cancellation_type = 'OTHER'`, `cancellation_reason = 'สัตว์เลี้ยงเสียชีวิต'`) และยกเลิก `PENDING` reminders<br>3. **Pet Ownership Transfer Guard:** ห้ามโอนเปลี่ยนเจ้าของหากยังมีคิว active ค้างอยู่ |
| **Domain 03 (`clinical`)** | D03 ↔ D02 | 1. **Open Encounter:** เมื่อ D03 เปิด `clinical.encounters` จากคิว ให้เรียก D02 Service เปลี่ยน `queue_entries` → `'IN_SERVICE'` (ตั้ง `service_started_at`) และ `appointments` → `'IN_SERVICE'` ใน UoW เดียวกัน<br>2. **Waiting Results:** เมื่อผลแล็บยังไม่มา (`encounter_status = 'WAITING_RESULTS'`) D03 ซิงค์ `queue_entries` ↔ `'ON_HOLD'`<br>3. **Recall Bridge:** เมื่อ D03 พร้อมใช้งาน `appointment.appointments` ไม่ต้องเก็บ FK ย้อนกลับ; ให้ D03 เก็บ `linked_appointment_id` และส่ง Service Callback มาอัปเดตเมื่อ D02 สร้าง/เลื่อน/ยกเลิก/No-Show นัด |
| **Domain 05 (`billing`)** | D05 → D02 | เมื่อบิลของเคสถูกชำระเงินครบ (`billing.invoices.invoice_status = 'PAID'`) ให้ Domain 05 เรียก Command ปิดคิว (`queue_status = 'COMPLETED'`, `completed_at = NOW()`) และปิดนัดหมาย (`booking_status = 'COMPLETED'`) ภายใน Transaction เดียวกัน *(ส่วนเคสฟรีไม่มีบิล ใช้การปิดคิวผ่าน `UC-Q06` โดยตรง)* |
