# 01 — แผนที่เส้นแบ่งข้าม Domain บนหน้า `/appointments` และคู่มือตอบคำถามทีม Backend

> [!NOTE]
> **อัปเดตล่าสุด (ถอดระบบ Queue):** ระบบยกเลิกหน้า `/queues`, ตาราง `appointment.queue_entries`, บัตรคิว `Q-xxx` และสถานะ `CHECKED_IN` แล้ว โดยรวม Flow เข้าหน้า `/appointments` (ปุ่ม "นัดหมายวันนี้" และ Split Button "สร้างนัดหมายใหม่ ▾" → Walk-in / รับเคสฉุกเฉินด่วน) และใช้ 4 ขั้นตอน `จองนัด → ยืนยันนัด → เข้าตรวจ → ปิดเคส` เชื่อมตรงกับ `Encounter` ดูสเปกล่าสุดที่ [02.Appointment_Management.md](../BusinessDomain/02.Appointment_Management.md) และ [02.appointment.md](../Database/02.appointment.md)

> **เป้าหมายของเอกสารนี้:** ตอบคำถามข้อแรกของผู้พัฒนาให้ชัดเจน 100% ว่า **"บนหน้าจอ `/appointments` มีชิ้นส่วนใดบ้างที่ไม่ใช่ของ Domain 02"** พร้อมจัดทำ **"Backend Defense Cheat Sheet"** เพื่อใช้อธิบายกับทีม Backend ได้ทันทีว่าแต่ละจุด *คืออะไร / อยู่ตรงไหน / ทำไมต้องมี / ลบออกได้ไหม / ใครเป็นเจ้าของข้อมูล (SSOT)*

---

## 1. แผนผังการจัดกลุ่มชิ้นส่วนบนหน้า `/appointments` ตาม Domain เจ้าของข้อมูล

### 1.1 ภาพรวมการแบ่งขอบเขต 5 โดเมน

| โดเมนเจ้าของ (SSOT) | สถานะปัจจุบันของ Backend | บทบาทต่อหน้า `/appointments` | แนวทางในรอบ Domain 02 |
| :--- | :--- | :--- | :--- |
| **Domain 02: Appointment Management** (`appointment.*` 5 ตาราง) | **Mock 100%** (เป้าหมายพัฒนา) | เจ้าของข้อมูลนัดหมาย, บริการในนัด, ช่วงเวลาพิเศษของหมอ, คิวรายวัน, ประวัติแจ้งเตือน | **Backend พัฒนาเต็มรูปแบบ** ตาม Phase 1–3 |
| **Domain 01: Owner & Pet** (`owner.*`) | **Real API เสร็จแล้ว** | ค้นหา/สร้างเจ้าของและสัตว์, ลงทะเบียนฉุกเฉิน 15 วิ, เติมประวัติให้ครบ, PDPA consent, สถานะสัตว์, นิสัย (`temperament`), ประวัติแพ้ยาเบื้องต้น (`initial_*`) | **ใช้งานต่อจาก API จริงที่มีอยู่แล้ว** (และเติมกฎ Cross-Domain Guard เช่น ห้ามจองให้สัตว์ `DECEASED`) |
| **Domain 00: Core Config** (`core.*`) | **Mock 100%** (`/settings` ยังไม่ทำ) | เวลาทำการคลินิก, วันปิดคลินิก, หมวดและรายการบริการ, Audit Logs, (และปุ่มเพิ่มหมวด/บริการแบบ Inline) | **Seed + Read-Only API** ใน Step 0; ปุ่มสร้างหมวด/บริการใหม่ให้ **`Disabled` + Muted + Tooltip** รอ D00 |
| **Domain 06: Staff & Ops** (`staff.*`) | **Mock 100%** (`/staff/*` ยังไม่ทำ) | รายชื่อสัตวแพทย์, ตารางเวรปกติ (`work_schedules`), วันลา (`staff_leaves`) | **Seed หมอ 1 คน + Read-Only API** ใน Step 0; คงโครงสร้างเผื่อ Multi-Vet แต่ Auto-default เป็นหมอคนเดียว |
| **Domain 03: Clinical & Medical** (`clinical.*`) | **Mock ปนใน D02 Store** (`/encounters` ยังไม่ทำ) | `AppointmentRecallSheet` (ติดตามผล & วัคซีน), `linkedEncounter` (`ENC-...`), ปุ่ม `"เปิด OPD"`, กล่อง `clinicalSafety` (แพ้ยา/โรคเรื้อรัง/คำเตือน) | **แยกออกจาก D02 รอบนี้ทั้งหมด**; UI ปรับปุ่ม Recall & เปิด OPD เป็น **`Disabled` + Muted + Tooltip**; Safety Box แสดงจาก D01 แทน |

---

## 2. ตารางแจกแจงชิ้นส่วนบน UI ที่ **ไม่ใช่ของ Domain 02** (Non-Domain-02 UI Inventory)

### 2.1 ส่วนของ Domain 01: Owner & Pet (ใช้ Real API ที่มีแล้ว)

| ตำแหน่งบนหน้า UI | Component / Hook ที่เกี่ยวข้อง | การกระทำ | API / Cache ที่ใช้ปัจจุบัน | หมายเหตุสำหรับ Backend D02 |
| :--- | :--- | :--- | :--- | :--- |
| ช่องค้นหาเจ้าของ/สัตว์ใน Walk-in & จองนัด | `WalkInPetSection`, `AppointmentNewFieldOwner` (`AppPetOwnerCombobox`) | อ่านรายชื่อ + รายละเอียดสัตว์ | **Real:** `getOwnersQuery`, `getPetsQuery`, `getPetByIdQuery` | D02 รับแค่ `owner_id`, `pet_id` แล้วไป Query/Validate จาก `owner.*` ใน DB จริง |
| ปุ่ม `"เจ้าของใหม่"` / `"เพิ่มสัตว์เลี้ยง"` แบบ Inline | `WalkInRegistrationDialogsHost`, `AppointmentClientRegistrationProvider` | สร้างเจ้าของ/สัตว์ | **Real:** `OwnerFormDialog`, `PetFormDialog` | D01 จัดการเองทั้งหมดก่อนส่ง `owner_id`/`pet_id` ให้ D02 |
| ปุ่ม `"เปิดคิวฉุกเฉินด่วน"` (`WalkInEmergencyModal`) | `EmergencyRegistrationDialog` (`useRegisterEmergencyMutation`) | สร้างเจ้าของ/สัตว์แบบย่อ 15 วิ | **Real:** `POST /api/v1/emergency-registrations` → ตามด้วย **Mock** คิว | ขั้นที่ 1 ใช้ D01 API เดิม, ขั้นที่ 2 ยิงเข้า D02 `POST /api/v1/queues/walk-in` (`priority = EMERGENCY`) |
| แบนเนอร์และปุ่ม `"เติมข้อมูลให้ครบ"` / `"เติมข้อมูลสัตว์เลี้ยง"` ใน Queue Detail | `QueueDetailCompleteProfile`, `QueueDetailOwnerHost`, `QueueDetailProfileDialogsHost` | ตรวจ + แก้ไขเจ้าของ/สัตว์ให้ครบ | **Real:** `getOwnerByIdQuery`, `update-owner`, `update-pet` | D02 **ไม่ต้องเก็บคอลัมน์สถานะความครบ** — Backend คำนวณ `registration_completeness` แบบ Dynamic จากตาราง D01 (`tax_id IS NULL` ฯลฯ) |
| ป้ายสถานะ PDPA (`รับแจ้งเตือนอัตโนมัติ` / `ไม่รับแจ้งเตือน`) | `AppointmentDetailSheetHeader`, `AppointmentDetailPdpaCard`, Dialogs แจ้งเตือน/เลื่อน/ยกเลิก, `AppointmentImpactedSheet` | อ่านสถานะ `APPOINTMENT` consent | ปัจจุบันฝัง Snapshot ใน Mock | Backend D02 ต้อง Query สดจาก `owner.owner_consents` (`consent_type = 'APPOINTMENT'`) ล่าสุด |
| ป้ายเตือนนิสัยสัตว์ (`AGGRESSIVE`/`NEEDS_MUZZLE`) & สถานะสัตว์ (`DECEASED`/`LOST`/`INACTIVE`/`TRANSFERRED`) | `WalkInPetSection`, `QueueDetailSheetSafetyAlert`, `AppointmentNewFieldOwner`, `AppointmentDetailSheetHeader` | อ่านและบล็อกตามกฎ | `getPetByIdQuery` + Mock Snapshot | D02 ต้องบังคับ Guard ใน Backend ห้ามจอง/เปิดคิวให้สัตว์ที่ `deleted_at IS NOT NULL` หรือ `status = 'DECEASED'` |
| ปุ่ม `"เปิดโปรไฟล์สัตว์เลี้ยง"` | `QueueKanbanCardHeaderAction`, `QueueTodayAppointmentCard`, `QueueDetailSheetFooter` | เปลี่ยนหน้าไป `/pets/$petId` | Real Route (Domain 01) | เป็น Link ฝั่ง Frontend ไม่เกี่ยวกับ D02 API *(บั๊ก Mock ปัจจุบันคือใช้ ID 9101+ จึงเปิดแล้ว 404)* |

---

### 2.2 ส่วนของ Domain 00: Core Config (Seed + Read-Only ใน Step 0)

| ตำแหน่งบนหน้า UI | Component / Hook ที่เกี่ยวข้อง | การกระทำ | Cache ที่ใช้ปัจจุบัน | แนวทางจัดการในรอบ Domain 02 |
| :--- | :--- | :--- | :--- | :--- |
| กรอบเวลาเปิด-ปิดคลินิก, วันหยุดประจำสัปดาห์, และแถบ/โซน `"คลินิกปิดทำการ"` บนปฏิทิน & ตัวเช็กเวลาว่าง | `AppointmentByDate`, `AppointmentByWeek`, `AppointmentByMonth`, `AppointmentSchedule`, `AppointmentNewFieldDateTime`, `AppointmentDetailRescheduleDialog`, `AppointmentScheduleExceptionCreateForm` | **อ่านอย่างเดียว (Read)** | **Mock:** `getClinicScheduleConfigQuery` (`core.mock-store.ts`) | Backend Seed `core.clinic_profile`, `core.clinic_business_hours` (+ optional `clinic_closures`) และเปิด **Read-Only Endpoint** `GET /api/v1/clinic/schedule-config` |
| ตัวเลือกหมวดหมู่บริการ & รายการบริการพร้อมระยะเวลามาตรฐาน | `AppointmentNewAppointmentService`, `AppointmentDetailEditForm`, `AppointmentNewServiceCategoryPicker`, `AppointmentNewServiceCatalogPicker` | **อ่านอย่างเดียว (Read)** | **API (Full-stream):** `listServiceCategoriesQuery`, `listServiceCatalogsQuery` | Backend เปิด Endpoints `GET /api/v1/clinic-settings/service-categories` (2-level nested tree, ไม่มี `?is_active`), `GET /api/v1/clinic-settings/service-catalogs` (`?category_id&status`) |
| ปุ่ม **`+ เพิ่มหมวดบริการใหม่`** และ **`+ เพิ่มรายการบริการใหม่`** ในหน้าสร้าง/แก้นัด | `AppointmentNewServiceCategoryPicker`, `AppointmentNewServiceCatalogPicker` | **สร้างใหม่ (Mutate D00)** | **Mock:** `useCreateServiceCategoryMutation`, `useCreateServiceCatalogMutation` | **อยู่นอกขอบเขต D02** — ไม่ทำ Endpoint สร้างในรอบนี้ ให้คงปุ่มบน UI เป็น **`Disabled` + Muted พร้อม Tooltip** *"รอเปิดใช้งานใน Domain 00 (ตั้งค่าบริการกลาง)"* |

---

### 2.3 ส่วนของ Domain 06: Staff & Clinic Operations (Seed 1 หมอ + Read-Only ใน Step 0)

| ตำแหน่งบนหน้า UI | Component / Hook ที่เกี่ยวข้อง | การกระทำ | Cache ที่ใช้ปัจจุบัน | แนวทางจัดการในรอบ Domain 02 |
| :--- | :--- | :--- | :--- | :--- |
| รายชื่อสัตวแพทย์, โซนตารางเวรเข้าตรวจ (`เวร 09:00–20:00`), และแถบสีเหลือง `"ลางาน (อนุมัติแล้ว)"` | `AppointmentByDate`, `AppointmentByWeek`, `AppointmentNewFieldDateTime`, `AppointmentDetailReassignVetDialog`, `AppointmentImpactedSheet`, `QueueFilterByVeterinarian`, `AssignVetDialog` | **อ่านอย่างเดียว (Read)** | **Mock:** `getEmployeeRosterQuery` (`employees.mock-store.ts`) + `board.vets` | Backend Seed `staff.employees` 1 คน (`CLINIC_OWNER`) + `staff.work_schedules` 7 วัน และเปิด **Read-Only Endpoint** `GET /api/v1/veterinarians/schedule-roster` |
| **จุดสับสนสำคัญ:** ชีตและปุ่ม `"เวลาพิเศษ"` (`AppointmentScheduleExceptionSheet`) | `AppointmentScheduleExceptionSheet`, Slot Popover `"บล็อกเวลา / จัดการช่วงนี้"` | **สร้าง / ยกเลิก (Mutate)** | **Mock:** `useCreateScheduleExceptionMutation`, `useCancelScheduleExceptionMutation` (`appointments.mock-store.ts`) | **ข้อควรระวัง:** แม้ในโค้ดจะเก็บ Zod Schema ไว้ใน `src/shared/schemas/employees/` แต่ **ตามเอกสาร DB ตาราง `appointment.veterinarian_schedule_exceptions` เป็นของ Domain 02 100%**! ห้ามตัดออก! |

---

### 2.4 ส่วนของ Domain 03: Clinical & Medical (แยกออกจากรอบ D02 ทั้งหมด)

| ตำแหน่งบนหน้า UI | Component / Hook ที่เกี่ยวข้อง | การกระทำ | Cache ที่ใช้ปัจจุบัน | แนวทางจัดการในรอบ Domain 02 |
| :--- | :--- | :--- | :--- | :--- |
| ปุ่ม **`ติดตามผล & วัคซีน`** และ **`AppointmentRecallSheet`** ทั้งชุด (2 แท็บ + 2 Dialog) | `AppointmentRecallTrigger`, `AppointmentRecallSheet`, `AppointmentRecallContactDialog`, `AppointmentRecallCloseDialog`, `AppointmentDetailAuditCard` (`linkedFollowUp`/`linkedVaccinePlan`) | **อ่าน + แก้ไข D03** (`follow_ups`, `vaccination_plans`) | **Mock:** `getAppointmentsBoardQuery` + **4 Mutations** (`recordFollowUpContact`, `cancelFollowUp`, `recordVaccinePlanContact`, `skipVaccinePlan`) | **แยกออกจาก D02 รอบนี้ทั้งหมด**; บน UI คงปุ่ม `"ติดตามผล & วัคซีน"` ไว้ในสถานะ **`Disabled` + Muted พร้อม Tooltip** *"รอเปิดใช้งานเมื่อเชื่อมต่อ Domain 03 (เวชระเบียน/แผนวัคซีน)"* |
| เลขเวชระเบียน **`linkedEncounter` (`OPD ENC-...`)** ในการ์ดรายละเอียดคิว | `QueueDetailIntakeCard` | **อ่าน + Mock Auto-Create** | สร้างจำลองอัตโนมัติใน `queues.mock-store.ts` เมื่อเข้า `IN_SERVICE` | **ตัดการสร้างจำลองใน Backend D02**; คง field `linked_encounter` เป็น `null` ใน Response ไปก่อนจนกว่า D03 จะส่งมาเชื่อม |
| ปุ่ม **`"เปิด OPD"`** ในหน้าคิว | `QueueKanbanCardFooterActions` (เปิด detail), `QueueDetailTimelineSection` (`<AppButtonLink to="/encounters">`) | นำทางไป `/encounters` | `/encounters` ยังเป็น `AppUnderDevelopmentScreen` | ปรับปุ่มลิงก์ไป `/encounters` ใน `QueueDetailTimelineSection` เป็น **`Disabled` + Muted พร้อม Tooltip** *"รอเปิดใช้งานใน Domain 03 (ห้องตรวจ OPD)"* |
| กล่อง **`QueueDetailSheetSafetyAlert`** ส่วนแพ้ยา/โรคเรื้อรัง/คำเตือน | `QueueDetailSheetSafetyAlert`, `WalkInPetSection`, `AppointmentNewFieldOwner` | แสดงป้ายเตือนแพ้ยา/โรคเรื้อรัง/alerts | Mock `clinicalSafety` (หลุดกฎเพราะเดาเป็น `NO_KNOWN_ALLERGIES` เมื่อไม่มีข้อมูล) | **ไม่สร้างตาราง `clinical.pet_*` ใน D02**; ใช้ข้อมูลที่มีจริงจาก Domain 01 (`temperament`, `initial_allergy_history`, `initial_medical_history`) พร้อมข้อความ Muted ว่าการคัดแยกแพ้ยาทางการแพทย์จะเปิดใช้ใน Domain 03 |

---

## 3. คู่มือตอบคำถามทีม Backend (Backend Defense Cheat Sheet)

> ใช้ตารางนี้เปิดตอบเวลาทีม Backend เสนอขอ *"ตัดบางส่วนออก"* หรือถามว่า *"ทำไมต้องมีในเมื่อคลินิกมีหมอคนเดียว?"*

| คำถามที่ทีม Backend มักถาม | จุดไหนในระบบ | คำตอบที่ถูกต้อง (Business + Architecture) | ตัดออกได้ไหม? |
| :--- | :--- | :--- | :--- |
| **1. "หมอมีแค่คนเดียว (เจ้าของคลินิก) ทำไมต้องมีตาราง `veterinarian_schedule_exceptions` (เวลาพิเศษ) ลบออกได้ไหม?"** | `appointment.veterinarian_schedule_exceptions` + `AppointmentScheduleExceptionSheet` | **ลบไม่ได้เด็ดขาด!** แม้มีหมอคนเดียว หมอก็ไม่ได้ว่างตรวจ OPD ตลอดเวลาเปิดร้าน:<br>- **`SURGERY_BLOCK`:** หมอต้องกันเวลา 2 ชม. เพื่อผ่าตัดทำหมัน/ขูดหินปูน ห้ามนัดตรวจทั่วไปมาแทรก<br>- **`BREAK`:** กันเวลาพักเที่ยง<br>- **`NO_BOOKING_SLOT`:** งดรับนัดชั่วคราว (เช่น ออกไปธุระ หรือช่วงทำเอกสาร) โดยไม่ต้องปิดทั้งคลินิก<br>- **`EXTRA_OPEN_SLOT`:** เปิดรับนัดเสริมนอกเวลาเวรปกติเฉพาะวัน | **ห้ามลบ** (จำเป็นมากใน Solo-Vet) |
| **2. "หมอมีคนเดียว ทำไมต้องเก็บ `veterinarian_id` และอ่าน `staff.work_schedules` / `staff.staff_leaves`? ให้ผูกแค่เวลาเปิด-ปิดคลินิกไม่ได้เหรอ?"** | `appointments.veterinarian_id`, `queue_entries.veterinarian_id`, `staff.work_schedules` | 1. **แยก "เวลาเปิดร้าน" กับ "เวลาหมอตรวจ":** คลินิกอาจเปิด 09:00–20:00 น. เพื่อให้ลูกค้าแวะซื้อของ/รับยา แต่หมออาจเข้าตรวจถึง 18:00 น. หรือลาครึ่งบ่าย<br>2. **ป้องกันการรื้อระบบเมื่อขยายทีม:** การมี `veterinarian_id` (ที่ Backend auto-default เป็นหมอ ID 1 ได้) และมีตารางเวรตั้งแต่ Day-0 ทำให้วันหน้าที่มีหมอคนที่ 2 ไม่ต้องแก้ Schema และ Migration ข้อมูลเก่าเลย | **ห้ามลบ** (Seed 1 หมอ + Auto-default เพื่อลดภาระหน้างาน) |
| **3. "ไม่มีหมอคนอื่นให้โอนเคส ทำไมต้องมีระบบ Impacted Appointments?"** | `ImpactedAppointmentsSheet` + `GET /api/v1/appointments/impacted` | แม้มีหมอคนเดียว แต่ถ้าหมอป่วยกะทันหัน ต้องปิดคลินิกฉุกเฉิน (`clinic_closures`) หรือลงบล็อกเวลาผ่าตัดด่วน (`schedule_exceptions`) ทับนัดที่จองล่วงหน้าไปแล้ว ระบบต้อง**รวบรวมนัดที่ชนทั้งหมดมาให้เจ้าของคลินิกไล่โทรเลื่อนหรือยกเลิกทีละเคส** โดยไม่ตกหล่น (แค่ปุ่ม "โอนให้หมออื่น" จะ `Disabled` ไว้ตอนมีหมอ 1 คน) | **ห้ามลบการตรวจ Impact** (ลดเฉพาะปุ่มโอนให้หมออื่นเป็น Disabled) |
| **4. "มี `appointment_type` แล้ว ทำไมต้องมีตาราง `appointment_services` แยกอีก 1 ตาราง?"** | `appointment.appointments.appointment_type` vs `appointment.appointment_services` | 1. **`appointment_type` เป็นหมวดใหญ่ใช้จัดสีปฏิทินและรายงาน** (เช่น `VACCINATION`, `SURGERY`)<br>2. **`appointment_services` เก็บรายการบริการจริงที่จองได้หลายรายการใน 1 นัด** (เช่น นัดตรวจสุขภาพ + เจาะเลือด CBC + วัคซีนพิษสุนัขบ้า) เพื่อคำนวณ **ระยะเวลารวม (`duration_minutes`)** และ **Snapshot ชื่อ/รหัสบริการ** ณ วันที่จอง (ถ้าอนาคตแก้ชื่อหรือเลิกใช้บริการใน Domain 00 นัดเก่าจะไม่เพี้ยน) | **ห้ามลบ** (เป็น 1 ใน 5 ตารางแกนหลักของ D02) |
| **5. "ยังไม่มีระบบส่ง LINE อัตโนมัติ ทำไมต้องสร้าง `appointment_reminders` และต้องไปเช็ก `owner_consents`?"** | `appointment.appointment_reminders` + `owner.owner_consents` | 1. **กฎหมาย PDPA (พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล):** แม้ยังไม่ได้ยิง LINE อัตโนมัติ แต่คลินิกต้องมีหลักฐานตรวจสอบว่าลูกค้ายินยอมให้ทักแชต/แจ้งเตือน (`APPOINTMENT = TRUE`) หรือไม่ หากไม่ยินยอมระบบต้องบล็อกเป็น `BLOCKED_NO_CONSENT` และให้พนักงานโทรศัพท์เท่านั้น<br>2. **ป้องกันการโทรซ้ำและใช้ยืนยันข้อพิพาท:** ตารางนี้ทำหน้าที่เป็น **สมุดบันทึกการติดต่อ** ว่าพนักงานโทรแจ้งเตือน/แจ้งเลื่อน/แจ้งยกเลิกไปแล้วหรือยัง กี่โมง โดยใคร | **ห้ามลบ** (ทำในรูปแบบ Manual Log + PDPA Check ใน Phase 3) |
| **6. "มี `booking_status` อยู่แล้ว ทำไมต้องมี `confirmation_status` แยกอีกคอลัมน์?"** | `appointments.booking_status` vs `appointments.confirmation_status` | ทั้งสองตัวบอกคนละมิติ:<br>- `booking_status` บอก **สถานะของใบนัดในกระบวนการทำงาน** (จอง → ยืนยัน → มาถึง/เข้าคิว → กำลังตรวจ → เสร็จ/ยกเลิก/ไม่มา)<br>- `confirmation_status` บอก **ผลลัพธ์การโทรคอนเฟิร์มล่วงหน้า** (`รอติดต่อ` / `ลูกค้ายืนยันมา` / `ติดต่อไม่ได้` / `ลูกค้าปฏิเสธนัด`) เพื่อแยกแยะระหว่าง *"ลูกค้าปฏิเสธนัด (ต้องรีบโทรเลื่อน)"* กับ *"โทรแล้วไม่รับสาย (ต้องโทรซ้ำ)"* โดยที่ใบนัดยังไม่ถูกยกเลิก | **ห้ามยุบรวม** (แยกมิติ Flow กับ Contact Outcome) |
| **7. "ฝั่ง Domain 01 ทำ `POST /api/v1/emergency-registrations` ไปแล้ว ทำไมฝั่ง Queue ต้องมาสนใจข้อมูล D01 ด้วย?"** | `WalkInEmergencyModal` + `QueueDetailCompleteProfile` | Endpoint ของ Domain 01 ทำหน้าที่แค่ **สร้างประวัติเจ้าของ/สัตว์แบบย่อ 15 วินาที** (`tax_id = NULL`, ไม่มีที่อยู่/PDPA) เพื่อให้ได้ `owner_id` และ `pet_id` กลับมาเท่านั้น ยังไม่ได้ออกบัตรคิว! Domain 02 จึงต้องรับ `{ owner_id, pet_id }` นั้นมาออกบัตรคิว `EMERGENCY` และแสดงป้าย `"รอเติมประวัติ"` (โดยคำนวณจากข้อมูล D01 ที่ยังไม่ครบ) เพื่อเตือนให้มาเก็บข้อมูลจริงหลังช่วยชีวิตสัตว์พ้นวิกฤตแล้ว | **ห้ามตัดการเชื่อม** (D01 สร้างคน/สัตว์, D02 ออกคิว) |
| **8. "ทำไมต้องมี API ของ Recall (`follow_ups`, `vaccination_plans`) ในหน้า UI ถ้าตอนนี้ยังไม่ให้ทำ?"** | `AppointmentRecallSheet` | ฝั่ง **Backend Domain 02 ไม่ต้องสร้างและไม่ต้องทำ** เพราะตาราง `follow_ups` และ `vaccination_plans` เป็นของ **Domain 03 (`clinical`)**; สาเหตุที่เห็นบนหน้าจอตอนนี้เพราะ UI ออกแบบมาเชื่อมกับ D03 ไว้ล่วงหน้า แต่ในรอบ D02 เราจะปรับปุ่มให้เป็น `Disabled` + Tooltip และเตรียม **Integration Contract** ไว้ให้ D03 มาเสียบต่อโดยไม่กระทบ API ของ D02 | **ไม่ต้องทำใน Backend D02** (รอทำใน D03) |
| **9. "`appointment_type` (12 ค่า) กับ `core.service_categories.category_code` (11 หมวด) ชื่อแทบเหมือนกัน ทำไมไม่ยุบรวมให้ใช้ชุดเดียวกัน?"** | `appointments.appointment_type` vs `core.service_categories.category_code` | ทั้งคู่คนละมิติกันแม้ชื่อดูซ้ำซ้อน:<br>1. **`appointment_type` = Visit/Scheduling Intent:** มี **`FOLLOW_UP`** (นัดติดตามผล) ซึ่งไม่ใช่หมวดบริการทางบัญชี และใน 1 นัดอาจเลือกบริการจากหลายหมวดร่วมกันได้ (เช่น `SURGERY` + `LABORATORY` + `DIAGNOSTIC_IMAGING`)<br>2. **`category_code` = Catalog/Billing Tree (Extensible):** รองรับหมวดย่อย (`parent_category_id`) และการเพิ่มหมวดใหม่ใน D00/D05<br>3. **ความเร็วและความเสถียร:** ปฏิทินใช้ `appointment_type` จัดสีคงที่และตรวจ `SURGERY_BLOCK` (`SURGERY`/`DENTAL`) ได้จากตาราง `appointments` โดยตรง ไม่ต้อง Join 3–4 ตารางหรือ Recursive หา Root Category และไม่พังเมื่อ D00 เพิ่มหมวดย่อยในอนาคต | **ห้ามยุบรวม** (แยกเจตนานัดออกจากหมวดบริการ) |
