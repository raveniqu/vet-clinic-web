# 06 — แผนการลงมือทำเป็นระยะและการตรวจสอบคุณภาพ (Checklist & Verification)

> เอกสารฉบับนี้กำหนดลำดับขั้นการพัฒนาที่ปลอดภัย (`mindful-feature-engineer`), Adaptive Approval Gate, Edge Cases และคำสั่งตรวจสอบหลังแก้ไข

---

## 1. Adaptive Approval Gate (`mindful-feature-engineer` Section 10)

งานชุดนี้จัดอยู่ใน **Level 2 (Standard Approval Gate)** เนื่องจาก:
- สร้าง Feature ใหม่ทั้งหมด (`src/routes/_private/appointments/`, `src/client/features/appointments/**`)
- เพิ่ม Shared Contract ใหม่ (`src/shared/schemas/appointments.schema.ts`)
- ขยายโมดูลร่วม (`src/client/features/pets/` เพิ่ม `PetFormDialog` + `onPetCreated` + `initialOwnerId`)
- มีแผน Refactor โมดูลข้างเคียง (`src/client/features/queue/` `WalkInClientModal` และ `src/client/features/pets/contexts/pet-vaccine-book.context.tsx`)

> **ข้อปฏิบัติ:** ก่อนลงมือแก้ไขโค้ดจริง ให้ยึดแผนในเอกสาร `01`–`06` ชุดนี้เป็น Scope และขอการยืนยันเมื่อเริ่มดำเนินการแต่ละ Phase

---

## 2. ลำดับขั้นการพัฒนา (Incremental Implementation Phases)

### Phase 1: Shared Schemas & Pure Domain Helpers (ฐานรากไร้ UI)
- [x] สร้าง `src/shared/schemas/core.schema.ts` และ `src/client/caches/core/**` (หมวดบริการ 11 หมวด, รายการบริการ, ราคา, เวลาทำการ, วันปิดคลินิก และ Inline Create Mutations)
- [x] สร้าง `src/shared/schemas/appointments.schema.ts` ตาม `SCHEMA-01`–`SCHEMA-04` (รีใช้ `getTodayBangkokIsoDate` จาก `owners.schema.ts`)
- [x] สร้าง `models/appointments-route-search.model.ts` และ `models/appointments.model.ts`
- [x] สร้าง Pure Helpers:
  - [x] `models/appointments-calendar.helpers.ts` (Bangkok time grid math, 15-min snap, week/month matrices)
  - [x] `models/appointment-availability.helpers.ts` (8-step conflict evaluator, smart next-slot finder, overlap cluster layout)
  - [x] `models/appointment-service-matching.helpers.ts` (Category-to-type resolution, species-aware Fast-path, Soft Guard, duration/buffer math)
  - [x] `models/appointment-transitions.helpers.ts` (state machine guards, Thai enum labels, `AppBadge` mapping)
- [x] เขียน Unit Tests สำหรับ Core Schemas/Mock Store และ Pure Service-Matching Helpers (`src/shared/schemas/core.schema.test.ts`, `src/client/features/appointments/models/appointment-service-matching.helpers.test.ts`)

### Phase 2: Cross-Feature Extension (`features/pets`)
- [ ] ขยาย `use-pet-form.ts` และ `pet-form.context.tsx` เพิ่ม `onPetCreated` และ `openCreate(options?)` พร้อมป้องกัน `useEffect` reset bug
- [ ] สร้าง `src/client/features/pets/components/form/pet-form-dialog.tsx` (Base UI `Dialog` บน Desktop, Fallback เป็น `PetFormSheet` บน Mobile)
- [ ] ทดสอบ Regression บนหน้า `/pets` และ `/pets/$petId` ว่าการสร้าง/แก้ไขสัตว์เลี้ยงและ `PetOwnerCreateModal` ยังทำงานเหมือนเดิม 100%

### Phase 3: Mock Engine, Contexts & Route Entry (`/appointments`)
- [ ] สร้าง `hooks/use-appointments-data.mock.ts` (เชื่อมชุดเจ้าของ/สัตว์เลี้ยง/สัตวแพทย์ให้สอดคล้องกับ Queue + เวลาทำการ + วันหยุด + เวร + วันลา + บล็อกเวลา + Follow-ups/Vaccine Plans)
- [ ] สร้าง `contexts/appointments-workspace.context.tsx`, `appointments-overlays.context.tsx`, `calendar-dnd.context.tsx` และ Scope Contexts
- [ ] สร้าง `src/client/features/appointments/screen.tsx` และอัปเดต `src/routes/_private/appointments/index.tsx` (`validateSearch` + `head` + `AppointmentsScreen`)
- [ ] รัน `bun run generate-routes` (ถ้าจำเป็นตาม TanStack Router) และตรวจ Route Tree

### Phase 4: Calendar Views (iPadOS/macOS Adaptation + Drag & Drop)
- [ ] สร้าง `appointments-workspace.tsx`, `appointments-header-actions.tsx`, `appointments-view-tabs.tsx` (`[ ปฏิทิน | รายการ ]`)
- [ ] สร้าง `calendar-sidebar.tsx` (`256px` Persistent Sidebar: Mini `AppCalendar`, KPI ย่อ, Vet Checkboxes, Layer Switches, Legend) และ `calendar-mobile-sidebar-sheet.tsx` (7-Day Week Strip + Sheet บน `< lg`)
- [ ] สร้าง `calendar-toolbar.tsx` (`< วันนี้ >`, `[ วัน | สัปดาห์ | เดือน ]`)
- [ ] สร้าง `calendar-day-view.tsx` (Multi-Vet Columns + Time Gutter + Current Time Line) + `calendar-day-vet-column.tsx`
- [ ] สร้าง `calendar-week-view.tsx` (7-Day Grid) และ `calendar-month-split-view.tsx` (Month Grid + Daily Split Agenda)
- [ ] สร้าง `calendar-event-block.tsx` + Pointer Drag & Drop + `reschedule-confirm-dialog.tsx` + Empty Slot Popover + Empty States

### Phase 5: List View & Search Toolbar
- [ ] สร้าง `appointments-list-toolbar.tsx` (Search Input + Date Presets Default `7 วันข้างหน้า` + Custom Range Popover + Vet Select + Column Picker + `AppQuickFilters` + Clear All)
- [ ] สร้าง `appointments-table-view.tsx` (`AppDataTable`) + `appointments-mobile-view.tsx` + `appointment-list-row-actions.tsx` + `appointments-list-empty.tsx`

### Phase 6: Operational Sheets, Dialogs & Cross-Feature Convergence
- [ ] สร้าง `appointment-booking-sheet.tsx` และ Sections ย่อย + `appointment-client-creation-modals.tsx` (Single-Active-Overlay `USAB-15` กับ `OwnerFormDialog` & `PetFormDialog`)
- [ ] สร้าง `appointment-detail-sheet.tsx` + `detail-pdpa-reminder-section.tsx` (PDPA `APPOINTMENT` enforcement) + `check-in-priority-dialog.tsx` + `cancel-appointment-dialog.tsx` + `no-show-dialog.tsx`
- [ ] สร้าง `schedule-exceptions-sheet.tsx` (พร้อมแจ้งเตือนนัดหมายเดิมที่ถูกบล็อกทับ)
- [ ] สร้าง `recall-sheet.tsx` + `recall-item-card.tsx` (2 แท็บ Follow-ups / Vaccine Plans + Book from Recall + Skip)
- [ ] เชื่อม Deep-Link จาก `pet-vaccine-book.context.tsx` (`/pets/$petId` → `/appointments`)
- [ ] Refactor `features/queue` (`WalkInPetSection` / `WalkInSheet` / `WalkInClientModal`) ให้โหมดลงทะเบียนปกติใช้ `OwnerFormDialog` + `PetFormDialog` (คงทางลัดฉุกเฉิน 4 ช่องไว้เฉพาะ Queue) และลบไฟล์/โค้ดซ้ำซ้อนที่ไม่ได้ใช้

---

## 3. Edge Cases ที่ต้องทดสอบก่อนปิดงาน

### 3.1 Domain & Business Logic Edge Cases
1. **สัตว์เลี้ยง `DECEASED`:** ห้ามเลือกจองนัดใหม่ได้ใน Combobox และไม่แสดงในคิวติดตามวัคซีน/นัดซ้ำ
2. **วันปิดทำการ (`core.clinic_closures`) & วันลา (`staff.staff_leaves`):** ห้ามจองหรือ Drag & Drop วางลงช่วงปิด/วันลา และแสดงชื่อสาเหตุชัดเจน
3. **การเลื่อนนัด (`RESCHEDULED`):** ใบเดิมเปลี่ยนเป็น `RESCHEDULED` (ลากต่อไม่ได้) และใบใหม่มี `rescheduled_from_appointment_id` ชี้กลับใบเดิมพร้อมลิงก์เปิดไปมาระหว่างกัน
4. **นัดซ้อนสัตว์เลี้ยงตัวเดียวกับต่างหมอ:** หากสัตว์เลี้ยง `PET-001` มีนัดกับหมอ A เวลา `10:00–10:30` แล้วพยายามจองหรือลากนัดของ `PET-001` อีกใบไปใส่คอลัมน์หมอ B เวลา `10:15–10:45` ระบบต้องปฏิเสธทันที
5. **`EXTRA_OPEN_SLOT` vs Blocking Exceptions:** ช่วงเปิดเสริมอนุญาตให้จองได้แม้ไม่มีเวรประจำ แต่หากชน `SURGERY_BLOCK` หรือ `BREAK` ต้องบล็อก
6. **PDPA `APPOINTMENT = false`:** ปิดการส่งข้อความอัตโนมัติ (`LINE_OA` / `SMS` / `EMAIL`) แสดงสถานะ/เหตุผลชัดเจน และยังคงบันทึก `PHONE` (โทรแจ้งเอง) ได้
7. **Single-Active-Overlay (`USAB-15`):** กดสร้างเจ้าของใหม่ → สร้างสัตว์ใหม่ → กลับมา Booking Sheet ต้องมี Overlay เปิดพร้อมกันไม่เกิน 1 ชั้นและ Draft ใน Booking Sheet (วัน/เวลา/หมอ/บริการ/เหตุผล) ต้องไม่หาย

### 3.2 UI/UX, Accessibility & Rules Compliance Checks
- [ ] ไม่มี `border-*` หรือ `ring-*` ใน `className` ของ `features/appointments/**` (`CLI-15`)
- [ ] ไม่มี `space-y-*` / `space-x-*` และใช้เฉพาะ `gap-2`, `gap-4`, `gap-6`, `gap-8` (`CLI-21`)
- [ ] ไม่มีข้อความหลัก/ปุ่มหลักที่ `text-xs` หรือ `Button size="xs"` (`CLI-20`), สระ/วรรณยุกต์ไทยไม่ซ้อนทับ (`TYPO-06`), ตัวเลขเวลา/รหัสใช้ `tabular-nums` (`TYPO-12`)
- [ ] ไม่มี Emoji ใน UI (`CLI-18`), ใช้ Base UI `render` / `items` / `ToggleGroup multiple` / `toast.add` ถูกต้อง (`shadcn/rules`)
- [ ] Keyboard navigation (`Tab`, `Enter`, `Escape`) สามารถเปิดการ์ด, เลื่อนนัดผ่านคีย์บอร์ด (`USAB-12`), ล้าง Search แล้วคืนโฟกัส (`USAB-05`) ได้ครบ
- [ ] ตรวจสอบ Light Mode, Dark Mode, Mobile (`375px`), Tablet (`768px`), Desktop (`1280px` / `1440px`+) โดยไม่เกิด Horizontal Overflow นอกกรอบตาราง

---

## 4. คำสั่งตรวจสอบหลังดำเนินการ (Verification Commands)

ทุกคำสั่งต้องรันด้วย `bun` ตามกฎ `GLOB-11`:

```powershell
bun run generate-routes
bun x tsc --noEmit
bun run check
bun run lint
bun run build
bun test
```

> **หมายเหตุ (Phase 2 — Backend Integration Readiness):** เมื่อ `vet-clinic-server` เพิ่ม Endpoint `/api/v1/appointments`, `/api/v1/schedule-exceptions`, `/api/v1/clinic-availability` และ `/api/v1/recalls` ใน Apidog OpenAPI แล้ว สามารถสร้าง `src/server/domain/appointments/`, `src/server/application/appointments/`, `src/server/infrastructure/appointments/`, `src/server/composition/appointments.container.ts`, `src/server-functions/appointments/*.fn.ts` และ `src/client/caches/appointments/` เพื่อแทนที่ `use-appointments-data.mock.ts` โดยไม่ต้องรื้อโครงสร้าง Zero-Props UI ของ `components/`
