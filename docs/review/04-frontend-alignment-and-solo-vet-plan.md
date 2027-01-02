# 04 — แผนปรับแก้ Frontend `/appointments`, Solo-Vet UX และแนวทางเชื่อม Real API

> [!NOTE]
> **อัปเดตล่าสุด (ถอดระบบ Queue):** ระบบยกเลิกหน้า `/queues`, ตาราง `appointment.queue_entries`, บัตรคิว `Q-xxx` และสถานะ `CHECKED_IN` แล้ว โดยรวม Flow เข้าหน้า `/appointments` (ปุ่ม "นัดหมายวันนี้" และ Split Button "สร้างนัดหมายใหม่ ▾" → Walk-in / รับเคสฉุกเฉินด่วน) และใช้ 4 ขั้นตอน `จองนัด → ยืนยันนัด → เข้าตรวจ → ปิดเคส` เชื่อมตรงกับ `Encounter` ดูสเปกล่าสุดที่ [02.Appointment_Management.md](../BusinessDomain/02.Appointment_Management.md) และ [02.appointment.md](../Database/02.appointment.md)

> [!IMPORTANT]
> **อัปเดตตาม `DEC-09`:** แนวคิดคง `veterinarian_id` และ Disabled UI จาก `DEC-04` ในหมวด 2 ถูกแทนที่ด้วยการลบ UI เลือก/โอน/กรองสัตวแพทย์ โมดูล `employees` และ Route `/staff/*` ออกทั้งหมด โดยใช้ **User ที่ Sign-in ปัจจุบัน (`currentStaff`)** และ **`clinic_schedule_exceptions`** ระดับคลินิกแทน (ดูรายละเอียดใน [00-overview-and-roadmap.md](./00-overview-and-roadmap.md))

> **วัตถุประสงค์:** แผนปฏิบัติการสำหรับฝั่ง Frontend เพื่อแก้ไขบั๊กที่มีอยู่แล้ว ปรับ Schema & UI ให้ตรงกับข้อตกลง Domain 02 และ Solo-Vet รวมถึงลำดับการเปลี่ยนผ่านจาก Mock Store ไปยัง Real Backend API ตามสถาปัตยกรรม `ARCH-01`–`ARCH-07`
>
> **สถานะล่าสุด (อัปเดต 2026-12-15):**
> - **งานฝั่ง Frontend (`src/shared/` + `src/client/` — หมวด 1 และหมวด 2):** `[x] DONE (Frontend Ready)` — ดำเนินการแก้ไขครบทุกรายการและผ่าน `bun run typecheck`, `bun run check` และ `bun run build` เรียบร้อยแล้ว
> - **งานเชื่อม Real Backend API (หมวด 3 — `src/server/` + `src/server-functions/`):** `[ ] WAIT BACKEND` — รอทีม Backend ส่งมอบ Migration & OpenAPI Spec (Step 0 → Phase 1 → Phase 2 → Phase 3)

---

## 1. งานแก้บั๊กและโครงสร้าง Shared Schemas (ทำได้ทันที — ไม่ต้องรอ Backend)

| ลำดับ | สถานะ | งานที่ต้องแก้ไข | ไฟล์ที่เกี่ยวข้อง | รายละเอียดการแก้ไข |
| :---: | :---: | :--- | :--- | :--- |
| **1** | `[x] DONE` | **แก้ Bug ค้นหารวม `Ctrl+K` ไม่กรองผลลัพธ์** | `src/client/features/appointments/contexts/dashboard-search.context.tsx`<br>`src/client/features/appointments/hooks/use-dashboard-search-dialog.ts` | ย้าย state `query`, `scope`, `activeIndex`, refs และ `resetSearchState` เข้าไปไว้ใน `DashboardSearchProvider` เพื่อให้ Header, Body, และ Footer แชร์ state ชุดเดียวกัน (พร้อม Reset อัตโนมัติเมื่อปิด Dialog / กด `Ctrl+K`) |
| **2** | `[x] DONE` | **แก้กฎ Two-Stage Intake (`UNASSESSED`)** | `src/client/features/appointments/helpers/queue/queue-form-mapper.helper.ts` | ปรับทั้ง `mapRegistryPetToWalkInState()` และ `mapPetCreatedPayloadToWalkInState()` ให้กำหนด `allergyAssessmentStatus` และ `conditionAssessmentStatus` เป็น **`UNASSESSED`** เมื่อไม่มีข้อมูลจาก D03 (ห้ามตั้งเป็น `NO_KNOWN_*` โดยอัตโนมัติ) |
| **3** | `[x] DONE` | **แก้ปุ่ม `"ดูรายละเอียดนัดหมาย"` จาก Queue Detail** | `src/client/features/appointments/hooks/queue/use-queue-detail-appointment.ts` | ปรับ `handleOpenAppointmentSchedule` ให้ใช้ `formatDateToIsoDate` จาก `scheduledStartAt` (fallback `queueDate`) แล้วเรียก `openAppointmentDateView(targetDate, "day")` + `openAppointmentDetail(appointment.appointmentId)` |
| **4** | `[x] DONE` | **แก้บั๊ก Mock Store เผลอตัดลิงก์ Recall + ซิงค์ 2 ทาง + Guard ข้อมูลจำลอง** | `src/client/caches/appointments/mocks/appointments.mock-store.ts`<br>`src/client/caches/queues/mocks/queues.mock-store.ts`<br>`src/client/caches/queues/mocks/queues.mock-seed.ts`<br>`src/client/features/appointments/helpers/mock-patient-guard.helper.ts`<br>`src/client/features/appointments/contexts/appointment/appointment-detail.context.tsx` | 1. เอาโค้ด unlink Recall ออกจาก `updateAppointmentInStore`, `reassignAppointmentVetInStore`, และ `updateAppointmentConfirmationInStore` + Auto-log reminder เมื่อ reschedule/reassign/cancel<br>2. เชื่อม Two-way Sync ระหว่าง `queues` ↔ `appointments` (`registerAppointmentsBoardSyncListener`, `syncAppointmentStatusFromQueueInStore`, `markAppointmentNoShowInStore` บันทึก `noShowMarkedAt`, คืนนัด `CONFIRMED` เมื่อยกเลิกคิว `CHECKED_IN` ก่อนเข้าตรวจ, เช็ก `petStatus === "ACTIVE"` + `ensureNoActiveQueueForPet`) และปรับ Service Snapshot ของ `apt101..104` ให้ตรงกัน<br>3. เพิ่ม `mock-patient-guard.helper.ts` ป้องกัน Mock ID `9000+`/`9100+` ยิง 404 ไป D01 + เพิ่ม `fallbackPatient` ใน `handleRebookAppointment` |
| **5** | `[x] DONE` | **ปรับ Shared Schemas & Slot Guard ให้ตรงข้อตกลง (`SCHEMA-05`/`07`)** | `src/shared/schemas/appointments/appointment-*.schema.ts`<br>`src/shared/schemas/queues/queue-enums.schema.ts`, `queue-inputs.schema.ts`<br>`src/shared/schemas/core/core-enums.schema.ts`<br>`src/shared/schemas/employees/employee-*.schema.ts`<br>`src/client/shared/helpers/appointment-slot-availability.helper.ts` | 1. ปรับ `appointmentReminderChannelSchema` เหลือ `["PHONE", "LINE_OA"]` (ตัด `SMS`/`EMAIL`) และอัปเดต Display Helper + Mock Seed #2<br>2. ลบ Enum ที่ซ้ำใน `queue-enums` แล้ว import จาก `appointment-enums` (+ ลบ unused `queueTaxIdSchema`, `queuePostalCodeSchema`)<br>3. แก้ `standardServiceCategoryCodeSchema` ใน `core-enums` + `appointment-service-matching.helper.ts` เป็น `DIAGNOSTIC_IMAGING` / `OTHER_SERVICES`<br>4. ย้าย `veterinarianScheduleExceptionSchema` + Enums จาก `employees/` ไป `src/shared/schemas/appointments/` และปรับ `appointmentServiceInputSchema` ให้ส่งเฉพาะ `{ serviceCatalogId, durationMinutes, notes }` (Mock Store resolve snapshot ฝั่งเซิร์ฟเวอร์)<br>5. แก้ Slot Engine Closure end-of-day เป็น `23:59:59.999` และเพิ่ม Guard เช็กหมอว่างเมื่อ `veterinarianId === null` |
| **6** | `[x] DONE` | **แก้ Visibility ของ Impact Banner & Mobile Pagination** | `src/client/features/appointments/components/appointment/sidebar/appointment-sidebar.tsx`<br>`src/client/features/appointments/components/dashboard/dashboard-workspace.tsx`<br>`src/client/features/appointments/components/appointment/headers/appointment-range-pagination-trigger.tsx` | 1. แสดง `AppointmentImpactBanner` ทั้งในมุมมอง `day`, `week` (ใน `DashboardWorkSpace`) และ `month` (ใน `AppointmentSidebar`)<br>2. เปิดปุ่มเลื่อนช่วงเวลา (`<` `>`) บน Mobile Viewport ใน `AppointmentRangePaginationTrigger` |
| **7** | `[x] DONE` | **เปลี่ยน Search ของลูกค้า Walk-in & Booking จาก Hard Cap 100 เป็น Server Search** | `src/client/features/appointments/hooks/queue/use-queues.ts`<br>`src/client/features/appointments/contexts/queue/walk-in-registration.context.tsx`<br>`src/client/features/appointments/contexts/appointment/appointment-client-registration.context.tsx`<br>`src/client/features/appointments/hooks/appointment/use-appointment-new-field-owner.ts` | เพิ่ม 300ms Debounced Server Search (`useDebouncedValue` + `keepPreviousData`) ส่ง `search` query parameter ไปยัง `getOwnersQuery` / `getPetsQuery` ทั้งในหน้า Walk-in และสร้างนัดหมายใหม่ |

---

## 2. แผนปรับ UI ตามหลัก **"ไม่ซ่อน / ไม่ลบ (`Disabled` + Muted + Tooltip)"** สำหรับข้ามโดเมนและ Solo-Vet

> **หลักการออกแบบที่ตกลงร่วมกัน:** คงปุ่ม, คอลัมน์, และตัวกรองทั้งหมดไว้บนหน้าจอเพื่อรักษาสถาปัตยกรรม UI และป้องกันไม่ให้ทีมพัฒนาหลงลืมจุดเชื่อมต่อในอนาคต หากส่วนใดยังไม่พร้อมใช้งานในรอบ Domain 02 หรือติดเงื่อนไข Solo-Vet ให้ปรับเป็น **`Disabled` + สีโทน Muted + Tooltip อธิบายเหตุผลสั้น ๆ เมื่อ Hover**
>
> *หมายเหตุทางเทคนิค UI (Implement แล้ว):* จัดการ Capability Flags กลางที่ `src/client/features/appointments/models/appointment-domain-capabilities.model.ts` (`APPOINTMENT_DOMAIN_CAPABILITIES`) และใช้ `aria-disabled="true"` (ไม่ใส่ `onClick` + จัดโทน muted `opacity-50 cursor-not-allowed`) บน `<Button>` ภายใต้ `<TooltipTrigger render={...}>` เพื่อให้ทั้ง Mouse Hover และ Keyboard Focus แสดง Tooltip ได้โดยไม่ติด Biome rule `lint/a11y/noNoninteractiveTabindex` จาก `<span tabIndex={0}>`

| สถานะ | ส่วนประกอบบนหน้า UI | ตำแหน่งไฟล์ | สถานะรอบ Domain 02 | ข้อความ Tooltip / พฤติกรรมที่ Implement แล้ว |
| :---: | :--- | :--- | :--- | :--- |
| `[x] DONE` | **ปุ่ม `+ เพิ่มหมวดบริการใหม่`** และ **`+ เพิ่มรายการบริการใหม่`** (Domain 00) | `appointment-new-service-category-picker.tsx`<br>`appointment-new-service-catalog-picker.tsx`<br>+ hooks ที่เกี่ยวข้อง | **`aria-disabled="true"` + Muted + Tooltip** *(ไม่ซ่อน/ไม่ลบ)* | คุมด้วย `enableD00InlineServiceCreate: false` — แสดง Tooltip `"รอเชื่อมระบบคลินิก (Domain 00) เพื่อเพิ่มหมวดหรือรายการบริการถาวร"` |
| `[x] DONE` | **ปุ่ม `"ติดตามผล & วัคซีน"`** (`AppointmentRecallTrigger` — Domain 03) | `appointment-recall-trigger.tsx`<br>`use-appointment-recall-trigger.ts` | **`aria-disabled="true"` + Muted + Tooltip** *(ไม่ซ่อน/ไม่ลบ)* | คุมด้วย `enableD03Recall: false` — ซ่อน Badge `overdueCount` ชั่วคราวระหว่างที่ปิดใช้งาน และแสดง Tooltip `"รอเปิดใช้งานระบบการรักษา (Domain 03 — OPD & Follow-ups)"` |
| `[x] DONE` | **ปุ่ม `"เปิด OPD"`** ที่ลิงก์ไป `/encounters` (Domain 03) | `queue-detail-timeline-section.tsx`<br>`use-queue-detail-timeline.ts` | **`aria-disabled="true"` + Muted + Tooltip** *(ไม่ซ่อน/ไม่ลบ)* | คุมด้วย `enableD03OpdNavigation: false` — แสดง Tooltip `"รอเปิดใช้งานระบบบันทึกการรักษา (Domain 03 — OPD Encounters)"` |
| `[x] DONE` | **กล่อง `clinicalSafety`** (แพ้ยา/โรคเรื้อรัง — Domain 03) | `queue-detail-sheet-safety-alert.tsx`<br>`use-queue-detail-safety-alert.ts`<br>`walk-in-pet-section.tsx`<br>`use-walk-in-pet-section.ts` | **แสดงผลจาก Domain 01 + `UNASSESSED`** | คุมด้วย `enableD03ClinicalSafetyPromotion: false` — แสดงข้อความ Muted อธิบายว่า `"ประวัติแพ้ยาและโรคประจำตัวถาวรจะบันทึกจากห้องตรวจ OPD (Domain 03) อัตโนมัติ"` |
| `[x] DONE` | **ปุ่ม `"โอนให้หมออื่น"` / `"เปลี่ยนสัตวแพทย์"`** (`ReassignVet`) | `appointment-detail-info-card.tsx`, `use-appointment-detail-info.ts`<br>`appointment-detail-sheet-footer.tsx`, `use-appointment-detail-footer.ts`<br>`appointment-impacted-card.tsx` | เมื่อมีหมอ Active $\le 1$ ท่าน (และเคสระบุหมอแล้ว) ให้ **`Disabled` + Muted + Tooltip** *(ไม่ซ่อน)* | แสดง Tooltip `"ต้องมีสัตวแพทย์ที่ปฏิบัติงานมากกว่า 1 ท่านจึงจะโอนเคสได้"` (หากเคสยังเป็น `null` ยังคงกดระบุหมอได้ตามเดิม) |
| `[x] DONE` | **คอลัมน์ `"ยังไม่ระบุสัตวแพทย์"` บน Day View** | `appointment.model.ts`<br>`use-appointment-day-view.ts`<br>`use-appointment-day-vet-column.ts`<br>`appointment-day-vet-column.tsx` | **คงคอลัมน์ไว้แบบยุบ/ขยายได้ (Collapsible)** *(ไม่ซ่อนถาวร)* | ยุบเป็นแถบแคบ (`w-12`) โดยอัตโนมัติเมื่อมี `0` รายการในวันนั้น, ขยายอัตโนมัติเมื่อมีรายการค้าง $> 0$, และกดปุ่มย่อ/ขยายพร้อม Tooltip ได้ตลอดเวลา (ยังคงรับ Drag-and-Drop ได้) |
| `[x] DONE` | **ตัวกรองสัตวแพทย์** (`QueueFilterByVeterinarian`, `AppointmentFilterByVets`) | `queue-filter-by-veterinarian.tsx`<br>`appointment-filter-by-vets.tsx` | **แสดงตามปกติ 100%** *(ไม่ซ่อน)* | มีหมอ 1 ท่านก็เลือก 1 ท่านได้ตามเดิม |
| `[x] DONE` | **ค่าเริ่มต้น `veterinarianId` ใน Walk-in / Emergency** | `use-walk-in-intake-form.ts`<br>`use-emergency-registration-controller.ts`<br>(`use-walk-in-emergency-modal.ts`) | **Auto-default เป็นหมอคนเดียว** *(แทน `UNASSIGNED`)* | เลือกหมอคนเดียวให้อัตโนมัติเมื่อ `active vets === 1` และฟอร์มยังไม่ dirty พร้อมยังคง Dropdown ให้เปลี่ยนเป็น `UNASSIGNED` ได้ตามเดิม |

---

## 3. แนวทางสลับจาก Mock Store ไปยัง Real Backend API (`ARCH-01`–`ARCH-07`)

เมื่อทีม Backend ส่งมอบ API ตาม **Step 0 → Phase 1 → Phase 2 → Phase 3** ให้เชื่อมต่อฝั่ง Frontend Server Layer ตามโครงสร้างเดียวกับ `owners` / `pets` ดังนี้:

- [ ] **WAIT BACKEND — Step 0 (Prerequisites):**
  - สร้าง `src/server/domain/core/` (หรืออ่านผ่าน `infrastructure/core/`) และ Server Functions:
    - `src/server-functions/core/get-clinic-schedule-config.fn.ts`
    - `src/server-functions/core/list-service-categories.fn.ts`
    - `src/server-functions/core/list-service-catalogs.fn.ts`
    - *(ยกเลิก `get-veterinarian-roster.fn.ts` และ `infrastructure/employees/` ตาม `DEC-09`)*
  - สลับ Query ใน `src/client/caches/core/queries/` จาก Mock Store เป็น Server Functions (แปลง `snake_case` → `camelCase` ใน `infrastructure/*/mappers` ตาม `SRV-11`/`SRV-13`)
- [ ] **WAIT BACKEND — Phase 1 (Queue Mode Cutover):**
  - สร้าง `src/server/domain/queues/`, `application/queues/`, `infrastructure/queues/queue-api.repository.ts`, `composition/queues.container.ts` และ 1 RPC per file ใน `src/server-functions/queues/*.fn.ts`:
    - `get-queue-board.fn.ts`
    - `create-walk-in-queue.fn.ts`
    - `check-in-appointment.fn.ts`
    - `update-queue-entry.fn.ts`
    - `transition-queue-status.fn.ts`
    - `mark-appointment-no-show.fn.ts`
  - อัปเดต `src/client/caches/queues/` ให้เรียก Server Functions จริงและลบ `complete-emergency-profile.mutate.ts` (ใช้ `invalidateQueries(appointmentKeys.board())` หลัง `OwnerFormDialog`/`PetFormDialog` อัปเดต Domain 1 สำเร็จแทน)
- [ ] **WAIT BACKEND — Phase 2 (Appointment Calendar & Schedule Exceptions Cutover):**
  - สร้าง `src/server/domain/appointments/`, `application/appointments/`, `infrastructure/appointments/appointment-api.repository.ts`, `composition/appointments.container.ts` และ `src/server-functions/appointments/*.fn.ts`:
    - `get-appointments-board.fn.ts`
    - `create-appointment.fn.ts`
    - `update-appointment.fn.ts`
    - `update-appointment-confirmation.fn.ts`
    - `reschedule-appointment.fn.ts`
    - `reassign-appointment-vet.fn.ts`
    - `cancel-appointment.fn.ts`
    - `create-schedule-exception.fn.ts`
    - `cancel-schedule-exception.fn.ts`
  - ให้ Client-side `evaluateSlotAvailability()` ทำงานต่อเพื่อความลื่นไหลของ UX (Instant Feedback + Drag Ghost) โดยยึดผลจาก Backend HTTP `409`/`422` เป็น Authority สูงสุด
- [ ] **WAIT BACKEND — Phase 3 (Reminders & Impacted Queue Cutover & Mock Cleanup):**
  - เพิ่ม `create-appointment-reminder.fn.ts` (`PHONE` / `LINE_OA`) และ `get-impacted-appointments.fn.ts`
  - ตรวจสอบ Typecheck และคุณภาพโค้ดผ่าน `bun run typecheck`, `bun run check` และ `bun run build` ก่อนลบไฟล์ `*.mock-seed.ts` และ `*.mock-store.ts` ของ D00/D02/D06 ออกจาก Production Path
