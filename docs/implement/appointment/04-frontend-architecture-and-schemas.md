# 04 — สถาปัตยกรรม Frontend, Contracts และโครงสร้างไฟล์ (`/appointments`)

> ออกแบบตามกฎ `.agents/rules/globals.md` (`GLOB-*`, `SCHEMA-*`), `.agents/rules/architecture.md` (`ARCH-01`–`ARCH-13`), `.agents/rules/client.md` (`CLI-01`–`CLI-21`) และหลัก `mindful-feature-engineer` / `shadcn` (`base-maia`)

---

## 1. ขอบเขตสถาปัตยกรรม Phase 1 (Frontend-First Interactive Mock)

1. **Shared Contracts (`src/shared/schemas/appointments.schema.ts`):**
   - เป็น Single Source of Truth ตาม `SCHEMA-01`–`SCHEMA-04`
   - นิยามด้วย Zod v4 (`zod: ^4.6.7`) แล้ว derive TypeScript Types ด้วย `z.infer<typeof ...>` เท่านั้น
   - เก็บเฉพาะ Cross-boundary DTOs, Domain Enums, Form/Action Input Schemas (ไม่เก็บ Client-only UI state เช่น `CalendarDragState`, `ListDatePreset`, `CalendarMode` ใน `src/shared/schemas/`)
2. **Route Layer (`src/routes/_private/appointments/index.tsx`):**
   - ทำหน้าที่ Routing, `validateSearch: appointmentsRouteSearchSchema`, `head()` metadata และ Render `<AppointmentsScreen />` เพียงอย่างเดียวตาม `ARCH-02` และ `CLI-01`
3. **Feature Layer (`src/client/features/appointments/**`):**
   - **Zero Props Architecture (`CLI-02`–`CLI-05`):** ทั้ง Screen และทุก Feature Component ห้ามรับหรือ destructure React props, ห้ามใช้ `ReturnType<typeof useX>`, ห้าม spread hook result ให้ลูก (`<Child {...hook} />`), และทุก Component เรียก Hook เฉพาะ Scope ของตัวเองโดยตรง (ยกเว้นการใช้ Context Provider ในลูป `.map()` เพื่อระบุ Item ปัจจุบัน เช่น `AppointmentCardProvider`, `CalendarVetColumnProvider`, `RecallItemProvider` ตามรูปแบบ `QueueLaneProvider` / `QueueCardProvider` ของหน้า Queue)
   - **1 Component ต่อ 1 ไฟล์ (`CLI-19`):** ห้ามสร้าง Nested Component หรือ Export หลาย Component ในไฟล์เดียวภายใน `features/appointments/**`
   - **ไม่มี Barrel Files (`GLOB-05`):** Import จากไฟล์ต้นทางโดยตรง ห้ามสร้าง `index.ts` เพื่อ Re-export
   - **ไม่สร้าง `src/server/**` และ `src/server-functions/**` ใน Phase 1:** Mock Store และ Interactive Engine อยู่ใน `features/appointments/` (และเตรียมรูปแบบ Contract ให้พร้อมย้ายเป็น TanStack Query Caches + Server Functions ใน Phase 2 เมื่อ `vet-clinic-server` เพิ่ม Endpoint `/api/v1/appointments`)

---

## 2. การออกแบบ Shared Schemas (`src/shared/schemas/appointments.schema.ts`)

### รายการ Schemas ที่ต้องสร้าง
- **Domain Enums (ตรงตาม `docs/Database/02.appointment_and_queue.md` และ `03.clinical_and_medical.md`):**
  - `appointmentTypeSchema` (9 ค่า)
  - `bookingChannelSchema` (`COUNTER`, `PHONE`, `LINE_OA`, `OTHER`)
  - `bookingStatusSchema` (8 ค่า)
  - `confirmationStatusSchema` (`PENDING`, `CONFIRMED`, `DECLINED`, `NO_RESPONSE`)
  - `cancellationTypeSchema` (`OWNER_REQUEST`, `VET_UNAVAILABLE`, `CLINIC_CLOSURE`, `OTHER`)
  - `scheduleExceptionTypeSchema` (`SURGERY_BLOCK`, `EMERGENCY_BUFFER`, `BREAK`, `NO_BOOKING_SLOT`, `EXTRA_OPEN_SLOT`)
  - `scheduleExceptionStatusSchema` (`ACTIVE`, `CANCELLED`)
  - `reminderTypeSchema` (`BEFORE_APPOINTMENT`, `CONFIRMATION_FOLLOW_UP`, `APPOINTMENT_UPDATE`, `APPOINTMENT_CANCELLATION`)
  - `reminderChannelSchema` (`PHONE`, `LINE_OA`, `SMS`, `EMAIL`)
  - `reminderDeliveryStatusSchema` (`PENDING`, `SENT`, `DELIVERED`, `FAILED`, `CANCELLED`, `BLOCKED_NO_CONSENT`)
  - `followUpTypeSchema`, `followUpStatusSchema`, `vaccinePlanCategorySchema`, `vaccinePlanStatusSchema`
- **DTO & Payload Schemas:**
  - `appointmentNumberSchema`: Regex `/^APT-[0-9]{6}-[A-Z]{2}[0-9]{4,}$/`
  - `appointmentServiceSnapshotSchema`
  - `appointmentItemSchema` (สำหรับ Calendar & List)
  - `appointmentReminderItemSchema`
  - `veterinarianScheduleExceptionSchema`
  - `clinicBusinessHourSchema`, `clinicClosureSchema`, `vetWorkScheduleSchema`, `vetApprovedLeaveSchema`
  - `recallFollowUpItemSchema`, `recallVaccinePlanItemSchema`
  - **Write Inputs:**
    - `createAppointmentInputSchema` (refine: `scheduledEndAt > scheduledStartAt`, `serviceIds` / `appointmentType`, ไม่จองให้สัตว์ `DECEASED`)
    - `updateAppointmentInputSchema` (เฉพาะบริการ, หมอ, เหตุผล, หมายเหตุ — ไม่ข้ามวันเวลา)
    - `rescheduleAppointmentInputSchema` (วัน/เวลา/หมอใหม่ + option ส่งแจ้งเตือน + เหตุผล)
    - `cancelAppointmentInputSchema` (บังคับ `cancellationType` + `cancellationReason` non-empty)
    - `markNoShowInputSchema` (`noShowNotes`)
    - `updateConfirmationInputSchema` (`confirmationStatus`)
    - `createAppointmentReminderInputSchema`
    - `createScheduleExceptionInputSchema` (`endAt > startAt`)
    - `checkInAppointmentInputSchema` (`priorityLevel`: `NORMAL` | `URGENT` | `EMERGENCY`)

> ใช้ Utility วันที่เขตเวลาไทย `getTodayBangkokIsoDate` จาก [owners.schema.ts](file:///d:/ravenique/vet-clinic-web/src/shared/schemas/owners.schema.ts#L14) ร่วมกัน (`GLOB-07`)

---

## 3. การตัดสินใจเชิงรูปแบบ (Design Pattern Decision — `mindful-feature-engineer`)

1. **Baseline ("No Pattern") สำหรับ UI, Hooks และ Contexts:**
   - ใช้ Functional React Composition + Single-Responsibility Hooks (`ARCH-12`) + Discriminated Unions ของ TypeScript ไม่สร้าง Class Hierarchy หรือ Abstraction ล่วงหน้าเกินความจำเป็น (`YAGNI`, `KISS`)
2. **Idiomatic State Transition Table (`DP-BEH-007` State — Paradigm Translation):**
   - *เหตุผล (Structural Pressure):* `booking_status` มี 8 สถานะที่มีกฎซับซ้อนว่าจะลากย้าย (Drag & Drop), แก้ไข, เลื่อนนัด, เช็คอิน, บันทึก No-Show หรือยกเลิกได้หรือไม่ (ทั้งบนปฏิทิน, ตารางรายการ และ Detail Sheet)
   - *การแปลรูปแบบ:* เขียนเป็น Pure Transition Matrix & Guard Functions ใน `models/appointment-transitions.helpers.ts` (`getAllowedAppointmentActions(status)`, `canDragAppointment(status)`, `assertAppointmentTransition(from, to)`) แทนการเขียน `if/else` กระจายตาม Hook หลายไฟล์
3. **Pure Availability & Conflict Evaluator (`DP-BEH-001` Pipeline — Paradigm Translation):**
   - *เหตุผล (Structural Pressure):* กฎตรวจสอบความว่าง 8 ข้อ (เวลาเปิดคลินิก, วันหยุด, เวรหมอ, วันลา, บล็อกเวลา, นัดซ้อนหมอ, นัดซ้อนสัตว์, สัตว์เสียชีวิต) ต้องถูกเรียกใช้ซ้ำทั้งใน Time-grid Background Shading, Drag & Drop Live Conflict Check, Booking Form Validation และ Schedule Exception Warning
   - *การแปลรูปแบบ:* แยกเป็น Pure Pipeline Module `models/appointment-availability.helpers.ts` (`evaluateSlotAvailability(...)`, `findNextAvailableSlots(...)`, `layoutOverlappingEvents(...)`) ปราศจาก React Side-Effects จึงเขียน Unit Test ได้โดยตรง

---

## 4. โครงสร้างโฟลเดอร์และไฟล์ทั้งหมด

### 4.1 Route & Shared & Caches
- `src/shared/schemas/core.schema.ts` *(Shared Core Config DTOs & Inline Create Inputs)*
- `src/shared/schemas/appointments.schema.ts`
- `src/client/caches/core/` *(Mock-backed TanStack Query Caches พร้อมสลับต่อ Backend API `/api/v1/core/*` ใน Phase 2)*
  - `keys.ts`, `core.mock-seed.ts`, `core.mock-store.ts`
  - `queries/list-service-categories.query.ts`, `queries/list-service-catalogs.query.ts`, `queries/list-service-prices.query.ts`, `queries/get-clinic-schedule-config.query.ts`
  - `mutates/create-service-category.mutate.ts`, `mutates/create-service-catalog.mutate.ts`, `mutates/reset-core-mock.mutate.ts`
- `src/routes/_private/appointments/index.tsx`

### 4.2 Feature Module (`src/client/features/appointments/`)

```text
src/client/features/appointments/
├── screen.tsx                                       # Composition Root หลัก (Zero Props)
├── models/
│   ├── appointments-route-search.model.ts           # Zod search params schema (deep-link)
│   ├── appointments.model.ts                        # Client UI state types, tab/mode/filter types, calendar colors
│   ├── appointments-calendar.helpers.ts             # Asia/Bangkok date math, week/month grid, 15-min snap, formatters
│   ├── appointment-availability.helpers.ts          # 8-step conflict evaluator, smart slot finder, overlap clustering
│   ├── appointment-service-matching.helpers.ts      # Category-to-type resolution, species-aware Fast-path, Soft Guard & duration sum
│   └── appointment-transitions.helpers.ts           # State machine transition guards, Thai labels, AppBadge tone map
├── contexts/
│   ├── appointments-workspace.context.tsx           # Domain data store (mock state), URL sync, primary filters & CRUD mutations
│   ├── appointments-overlays.context.tsx            # Single-Active-Overlay coordinator (USAB-15): Booking/Detail/Exception/Recall/Owner/Pet
│   ├── calendar-dnd.context.tsx                     # Pointer Drag-and-Drop state, live conflict result & pending reschedule target
│   ├── calendar-vet-column.context.tsx              # Scope provider ต่อคอลัมน์สัตวแพทย์ใน Day View
│   ├── calendar-event.context.tsx                   # Scope provider ต่อ Event Block บนปฏิทิน (Day/Week/Month)
│   ├── appointment-list-row.context.tsx             # Scope provider ต่อแถว/การ์ดในแท็บ "รายการ"
│   ├── recall-item.context.tsx                      # Scope provider ต่อรายการใน Sheet ติดตามนัดซ้ำ/วัคซีน
│   └── booking-services-filter.context.tsx          # Scope provider แชร์ selectedCategoryId ระหว่าง Control 1 กับ Control 2
├── hooks/
│   ├── use-appointments-data.mock.ts                # Mock data (สอดคล้องสัตว์/เจ้าของ/หมอจาก Queue + เวร + วันหยุด + Recall)
│   ├── use-appointments-screen.ts                   # Screen layout & active tab + mobile check
│   ├── use-appointments-header.ts                   # Header title, today badge, recall count, header actions
│   ├── use-appointments-tabs.ts                     # [ปฏิทิน | รายการ] tab state + URL sync
│   ├── use-calendar-sidebar.ts                      # Mini AppCalendar, vet checkboxes, layer switches, compact metrics
│   ├── use-calendar-toolbar.ts                      # < วันนี้ >, date range heading, [วัน|สัปดาห์|เดือน], mobile filter trigger
│   ├── use-calendar-day-grid.ts                     # Multi-vet columns, current time line, slot click, drop zones
│   ├── use-calendar-week-grid.ts                    # 7-day columns, closures, drop zones
│   ├── use-calendar-month-split.ts                  # Month matrix + daily split agenda
│   ├── use-calendar-event-card.ts                   # Event display, status badge, pointer drag trigger, click detail
│   ├── use-appointments-list-toolbar.ts             # Search input (USAB-05), date presets, quick filters (useQuickFilters), columns
│   ├── use-appointments-table.ts                    # TanStack Table + AppDataTable + Mobile cards
│   ├── use-appointment-list-row-actions.ts          # Row quick actions (confirm, check-in, reschedule, cancel)
│   ├── use-appointment-booking-sheet.ts             # Booking/Edit form state, owner/pet combobox, schedule availability, validation
│   ├── use-booking-appointment-type.ts              # Frequent 4 Radio Cards + Overflow mode สำหรับประเภทการนัดหมาย
│   ├── use-booking-service-fast-path.ts             # Species-aware Fast-path 3-5 recommended services
│   ├── use-booking-service-category-picker.ts       # Control 1: Searchable Category Picker + Inline Create Category
│   ├── use-booking-service-catalog-picker.ts        # Control 2: Searchable Service Catalog Picker + Inline Create Service
│   ├── use-booking-selected-services.ts             # Selected services summary, duration/buffer breakdown & Soft Guard
│   ├── use-booking-channel.ts                       # Radio Card state ช่องทางที่นัดหมายเข้ามา
│   ├── use-appointment-client-creation-bridge.ts    # Bridge เปิด OwnerFormDialog & PetFormDialog (Single-Active-Overlay)
│   ├── use-appointment-detail-sheet.ts              # Detail view, PDPA guard, reminder form, check-in, transitions
│   ├── use-reschedule-confirm-dialog.ts             # Confirm dialog สำหรับ Drag & Drop และ Sheet reschedule
│   ├── use-cancel-appointment-dialog.ts             # Cancel reason + cancellation_type dialog
│   ├── use-no-show-dialog.ts                        # No-show dialog + notes
│   ├── use-schedule-exceptions-sheet.ts             # Vet schedule exception list & create/cancel form + impact check
│   └── use-recall-sheet.ts                          # Follow-ups & Vaccine plans recall tabs, filter, book-from-recall, skip
└── components/
    ├── workspace/
    │   ├── appointments-workspace.tsx               # AppDashboardRoot (max-w-full min-w-0) + Header + Tabs + Overlays
    │   ├── appointments-header-actions.tsx          # ปุ่ม Recall (Badge), บล็อกเวลา, + สร้างนัดหมาย
    │   └── appointments-view-tabs.tsx               # AppTabsList [ปฏิทิน | รายการ] + conditional content
    ├── calendar/
    │   ├── calendar-workspace.tsx                   # Flex container: Persistent Sidebar (lg+) + Main Panel (min-w-0 flex-1)
    │   ├── calendar-sidebar.tsx                     # AppCard (256px) วาง Mini Calendar, KPI ย่อ, Vet Checkboxes, Layers, Legend
    │   ├── calendar-mobile-sidebar-sheet.tsx        # Sheet สำหรับจอ < lg + แถบ iOS Week Strip บน Mobile
    │   ├── calendar-toolbar.tsx                     # < วันนี้ >, หัวข้อวันที่/เดือน, [วัน | สัปดาห์ | เดือน]
    │   ├── calendar-day-view.tsx                    # Day Multi-Vet Columns + Time Gutter + Current Time Line
    │   ├── calendar-day-vet-column.tsx              # Header ชื่อหมอ/สถานะเวร + Overlay ปิด/ลา/บล็อก + Drop Zone
    │   ├── calendar-week-view.tsx                   # 7-Day Time-Grid + Drop Zones
    │   ├── calendar-month-split-view.tsx            # iPadOS Split: Month Grid ซ้าย + Daily Agenda ขวา
    │   ├── calendar-event-block.tsx                 # iOS Event Card (left accent strip + tinted surface + status badge + drag handle)
    │   ├── calendar-slot-action-popover.tsx         # Popover เมื่อคลิกสล็อตว่าง (+ จองนัด | + บล็อกเวลา)
    │   └── calendar-empty-state.tsx                 # Empty states แยกกรณี (คลินิกปิด / ไม่ได้เลือกหมอ)
    ├── list/
    │   ├── appointments-list-workspace.tsx          # Search Toolbar + Table/Mobile Cards
    │   ├── appointments-list-toolbar.tsx            # AppCard Toolbar (เฉพาะแท็บรายการ)
    │   ├── appointments-list-search-input.tsx       # Search input + clear (×) คืนโฟกัส
    │   ├── appointments-list-date-presets.tsx       # ToggleGroup [วันนี้ | 7 วัน | 30 วัน | ทั้งหมด | กำหนดเอง]
    │   ├── appointments-list-quick-filters.tsx      # AppQuickFilters + reset button
    │   ├── appointments-list-vet-select.tsx         # Select สัตวแพทย์
    │   ├── appointments-list-column-picker.tsx      # Column visibility toggle
    │   ├── appointments-table-view.tsx              # AppDataTable (Desktop)
    │   ├── appointments-mobile-view.tsx             # Responsive Cards (Mobile)
    │   ├── appointment-list-row-actions.tsx         # ปุ่ม Quick Action + DropdownMenu
    │   └── appointments-list-empty.tsx              # Empty state พร้อมปุ่มล้างตัวกรอง / สร้างนัดหมาย
    ├── sheets/
    │   ├── appointment-booking-sheet.tsx            # Sheet จอง/แก้ไขนัดหมาย
    │   ├── booking-pet-owner-section.tsx            # Combobox เลือกสัตว์/เจ้าของ + ปุ่ม + เจ้าของใหม่ / + เพิ่มสัตว์ใหม่
    │   ├── booking-channel-section.tsx              # การ์ด Radio Cards ช่องทางที่นัดหมายเข้ามา
    │   ├── booking-appointment-type-section.tsx     # การ์ด Radio Cards ประเภทการนัดหมาย + Overflow mode
    │   ├── booking-services-section.tsx             # การ์ดรายการบริการ (ครอบ Control 1 หมวด + Control 2 บริการ + Summary)
    │   ├── booking-service-category-picker.tsx      # Control 1: Popover เลือกหมวดบริการ + เพิ่มหมวดบริการใหม่
    │   ├── booking-service-fast-path.tsx            # ปุ่มลัด 3-5 บริการแนะนำตามประเภท/หมวด & ชนิดสัตว์
    │   ├── booking-service-catalog-picker.tsx       # Control 2: Popover ค้นหาบริการ + เพิ่มบริการใหม่ Inline
    │   ├── booking-selected-services-list.tsx       # สรุปบริการที่เลือก เวลารวม/Buffer และ Soft Guard Alerts
    │   ├── booking-schedule-vet-section.tsx         # Date/Time/Vet + Live Availability Alert + Smart Slot Suggestions
    │   ├── booking-notes-section.tsx                # เหตุผลเบื้องต้น + หมายเหตุภายใน
    │   ├── appointment-detail-sheet.tsx             # Sheet รายละเอียดนัด + Check-in + Actions
    │   ├── detail-pdpa-reminder-section.tsx         # สถานะ PDPA + ยืนยันนัด + ฟอร์ม/Log แจ้งเตือน
    │   ├── schedule-exceptions-sheet.tsx            # Sheet จัดการบล็อกเวลาสัตวแพทย์
    │   ├── recall-sheet.tsx                         # Sheet คิวติดตามนัดซ้ำ & วัคซีน (2 แท็บ)
    │   └── recall-item-card.tsx                     # การ์ดแสดงรายการ Follow-up / Vaccine Plan + Actions
    └── dialogs/
        ├── reschedule-confirm-dialog.tsx            # Confirm ย้าย/เลื่อนนัด (แสดงเวลาเก่า->ใหม่ + PDPA reminder checkbox)
        ├── cancel-appointment-dialog.tsx            # ยกเลิกนัด (บังคับเลือก cancellation_type + เหตุผล)
        ├── no-show-dialog.tsx                       # บันทึกไม่มาตามนัด + หมายเหตุ
        ├── check-in-priority-dialog.tsx             # เลือกระดับความเร่งด่วน (NORMAL/URGENT/EMERGENCY) ก่อนออกบัตรคิว Q-NNN
        └── appointment-client-creation-modals.tsx   # Compose OwnerFormProvider + OwnerFormDialog & PetFormProvider + PetFormDialog
```

---

## 5. Checklist การปฏิบัติตาม Rules ในระดับโค้ด

| กฎอ้างอิง | ข้อกำหนดที่ต้องตรวจสอบทุกไฟล์ใน `appointments` |
| :--- | :--- |
| `GLOB-02` – `GLOB-05` | ห้าม `../../` (ใช้ `#/`), แยก `import type`, Named imports เท่านั้น, ห้ามสร้าง Barrel `index.ts`, ใช้ `bun` เท่านั้น (`GLOB-11`) |
| `CLI-01` – `CLI-05` | Route render `AppointmentsScreen` เท่านั้น; Screen/Component Zero Props 100%; ห้ามซ่อน props ใน `ReturnType` |
| `CLI-14` – `CLI-15` | ห้ามแก้ `src/client/shared/shadcn/**`; **ห้ามใส่ `border-*` หรือ `ring-*` ใน `className` ของ Feature** (ใช้ `<Card>`, `<Item variant="outline">`, `<Separator />`, `<Button variant="outline">`, หรือ `span` แถบสี) |
| `CLI-17` – `CLI-18` | ห้ามเพิ่ม CSS classes/keyframes ใน `global.css`; ห้ามใช้ Emoji ใน UI (ใช้ `lucide-react` และ `AppSpeciesIcon` เท่านั้น) |
| `CLI-20` – `CLI-21` | ใช้ `text-sm` เป็นฐาน (ห้าม `Button size="xs"` หรือข้อความหลัก `text-xs`), ภาษาไทยใส่ `leading-relaxed`; เว้นระยะด้วย Flex/Grid `gap-2` / `gap-4` / `gap-6` / `gap-8` และ **ปลอด `space-*`** |
| `shadcn/rules/base-vs-radix` | โปรเจกต์ใช้ Base UI (`style: "base-maia"`): Trigger ใช้ `render={<Button />}`, `Select` ส่ง `items={...}` + ห่อ `SelectGroup`, `ToggleGroup` ใช้ `multiple` (boolean) + array value, `toast.add({...})` |
