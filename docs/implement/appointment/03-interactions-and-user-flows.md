# 03 — การโต้ตอบและ User Flows ละเอียด (`/appointments`)

> เอกสารฉบับนี้อธิบาย Step-by-step Interaction Flows, Validation Guards, Drag & Drop + Conflict Evaluation, Overlay Layer Discipline (`USAB-15`) และ Deep-Link Contracts ระหว่างโมดูล

---

## 1. Flow A: จองนัดหมายใหม่ (Click-to-Book & Booking Sheet)

### 1.1 จุดเริ่มต้น (Entry Points)
1. กดปุ่ม **`+ สร้างนัดหมาย`** ใน Header Actions → เปิด `AppointmentBookingSheet` (`mode = "create"`, วันที่เริ่มต้น = `selectedDate`, เวลาเริ่มต้น = สล็อตว่างถัดไปที่ใกล้ที่สุด)
2. **คลิกช่องเวลาว่างบน Day/Week Time-Grid (Click-to-Book):**
   - คลิกช่องว่างในคอลัมน์สัตวแพทย์/วันที่ → เปิด Popover สั้น (2 ตัวเลือก: **`สร้างนัดหมายเวลานี้`** | **`บล็อกเวลาสัตวแพทย์`**) หรือหากคลิกในคอลัมน์ `"ยังไม่ระบุสัตวแพทย์"` จะเปิดสร้างนัดหมายโดยตั้ง `veterinarianId = null`
   - Pre-fill `appointmentDate`, `scheduledStartAt`, `veterinarianId` ตามตำแหน่งที่คลิกทันที (`Working Memory`, `FORM-17`)
3. **กด `"จองนัดหมายเลย"` จาก Recall Sheet หรือ Deep-Link จาก `/pets/$petId`:**
   - Pre-fill `ownerId`, `petId`, `appointmentType` (`FOLLOW_UP` หรือ `VACCINATION`), `appointmentDate` (`recommended_date` / `planned_due_date`), บริการแนะนำ, `appointmentReason`, และอ้างอิง `linkedFollowUpId` / `linkedVaccinePlanId`

### 1.2 ขั้นตอนภายใน `AppointmentBookingSheet`
จัดกลุ่มด้วย `AppFieldSet` + `AppFieldLegend` (`FORM-01`, `FORM-03`, `LAY-03`, `CLI-21` `gap-4`/`gap-6`):

1. **ส่วนที่ 1: เจ้าของและสัตว์เลี้ยง (`*`)**
   - **Combobox ค้นหาทะเบียนเดิม:** ค้นหาจากชื่อสัตว์, รหัส `PET-...`, ชื่อเจ้าของ, `OWN-...` หรือเบอร์โทร
     - แสดง `AppSpeciesIcon`, ชื่อสัตว์, พันธุ์, ชื่อเจ้าของ, เบอร์โทร, และ Status Badge
     - สัตว์เลี้ยงที่สถานะ `DECEASED` จะถูก `disabled` พร้อม `NegativeBadge` `"เสียชีวิต (ห้ามจอง)"` ตามกฎ Domain 02
     - เมื่อเลือกสัตว์เลี้ยงแล้ว แสดง Summary `Item variant="outline"` + ป้ายเตือนกรณีมีประวัติ `temperament` (`AGGRESSIVE` / `NEEDS_MUZZLE`) หรือสถานะ PDPA `APPOINTMENT` (`WarningBadge` หากไม่ยินยอมรับแจ้งเตือน)
   - **ปุ่มสร้างข้อมูลใหม่ (Single Design Source — รายละเอียดใน Doc 05):**
     - ปุ่ม **`+ เจ้าของใหม่`** → เปิด `OwnerFormDialog`
     - ปุ่ม **`+ เพิ่มสัตว์เลี้ยงใหม่`** → เปิด `PetFormDialog` (ส่ง `initialOwnerId` ให้อัตโนมัติหากเลือกเจ้าของไว้แล้ว)
     - **Single-Active-Overlay Guard (`USAB-15`):** ก่อนเปิด `OwnerFormDialog` หรือ `PetFormDialog` ระบบจะเก็บ Draft ของ `AppointmentBookingSheet` ไว้ใน Context แล้วปิด Sheet ชั่วคราว (ไม่ซ้อน Modal หลายชั้น) เมื่อบันทึกหรือปิด Dialog จะเปิด `AppointmentBookingSheet` กลับมาอัตโนมัติพร้อมเลือกเจ้าของ/สัตว์เลี้ยงที่เพิ่งสร้างให้ทันที
2. **ส่วนที่ 2: ช่องทางที่นัดหมายเข้ามา (`BookingChannelSection` — Radio Cards)**
   - ใช้ Radio Card (`RadioGroup` + `AppFieldLabel` + `Field` + ไอคอนวงกลม + `RadioGroupItem`) ตามมาตรฐานเดียวกับ `PetBiologicalField` สำหรับ 4 ช่องทาง (`COUNTER`, `PHONE`, `LINE_OA`, `OTHER`) (`USAB-07`)
3. **ส่วนที่ 3: ประเภทการนัดหมาย (`BookingAppointmentTypeSection` — Radio Cards + Overflow Mode)**
   - แสดง 4 ประเภทพบบ่อย (`CONSULTATION`, `VACCINATION`, `HEALTH_CHECK`, `FOLLOW_UP`) แบบ Radio Card พร้อมไอคอนวงกลมและ Badge สีปฏิทิน + ปุ่ม `"ประเภทอื่น ๆ"` เพื่อสลับเข้าโหมด Popover ค้นหา (`MEDICAL_TREATMENT`, `SURGERY`, `DENTAL`, `DIAGNOSTIC`, `OTHER`) พร้อมปุ่มกลับไปเลือกประเภทหลัก (`USAB-07`, `Pareto Principle`)
4. **ส่วนที่ 4: รายการบริการ (`BookingServicesSection` — แยก Control หมวดบริการ vs รายการบริการ + Soft Guard)**
   - **Control 1 — หมวดบริการ (`BookingServiceCategoryPicker`):** Popover แยกสำหรับเลือก `"ทุกหมวดบริการ"` หรือหมวดบริการเฉพาะ (Auto-sync ตามประเภทการนัดหมายที่เลือก แต่ผู้ใช้สลับเป็นทุกหมวดได้ตลอด) พร้อม Inline `"+ เพิ่มหมวดบริการใหม่"` เท่านั้น
   - **Control 2 — เลือกรายการบริการ (`BookingServiceFastPath` + `BookingServiceCatalogPicker`):**
     - **Fast-path Zone:** แสดงบริการแนะนำ 3–5 รายการที่ตรงกับหมวด/ประเภท + บริการประกอบที่ใช้คู่กันบ่อย และคัดกรองตาม `speciesGroup` ของสัตว์ที่เลือกด้านบน (`Species-Aware Fast-path`)
     - **Service Catalog Popover:** ค้นหารายการบริการ (กรองตามหมวดจาก Control 1) พร้อม Inline `"+ เพิ่มบริการใหม่"` เท่านั้น (ไม่ปนการสร้างหมวดหมู่)
   - **Selected Summary & Soft Consistency Guard (`BookingSelectedServicesList`):** แสดงรายการบริการที่เลือกไว้พร้อมลบออกทีละตัวได้จนถึง `0` รายการ, คำนวณ `durationMinutes` รวม (`default_duration_minutes + pre_buffer_minutes + post_buffer_minutes`) แบบ Real-time และตรวจสอบความสอดคล้อง:
     - หากเลือกบริการที่ขัดแย้งกับ `appointment_type` หลัก (เช่น ตั้ง `ทันตกรรม` แต่เลือกเฉพาะ `ผ่าตัดทำหมันแมว`) ระบบไม่แก้ค่าทับเงียบ ๆ แต่แสดง `<Alert>` แนะนำพร้อมปุ่ม 1 คลิก `"เปลี่ยนประเภทเป็น ..."`
     - หากเลือกบริการที่แท็กเฉพาะชนิดสัตว์อื่น ระบบแสดงคำเตือนชัดเจนให้ตรวจสอบก่อนบันทึก
5. **ส่วนที่ 5: วัน-เวลา และสัตวแพทย์ (`*`)**
   - เลือกวันที่ (`Popover` + `AppCalendar`), เวลาเริ่มต้น (`Select` สล็อตทีละ 15 นาที + แสดงป้ายสถานะว่าง/ชนในแต่ละช่วงเวลา), ระยะเวลา / เวลาสิ้นสุด, และสัตวแพทย์ (`ยังไม่ระบุหมอ` หรือเลือกหมอที่เข้าเวร)
   - **Live Availability Banner (`Alert`):** ทำงานผ่าน Pure Availability Evaluator ทันทีเมื่อเปลี่ยนวัน/เวลา/หมอ/สัตว์เลี้ยง:
     - **Hard Error (`Alert variant="destructive"`):** คลินิกปิด (`clinic_closures`), นอกเวลาทำการ (`clinic_business_hours`), วันลาอนุมัติ (`staff_leaves`), บล็อกเวลา (`SURGERY_BLOCK` / `BREAK` / `NO_BOOKING_SLOT` / `EMERGENCY_BUFFER`), นัดซ้อนของหมอ, นัดซ้อนของสัตว์เลี้ยงตัวเดียวกัน — แสดงเหตุผลชัดเจนพร้อมปุ่มกดรับข้อเสนอ **"เลือกช่วงว่างถัดไป"** (Smart Slot Suggestion)
     - **Advisory (`Alert`):** เช่น ไม่ระบุสัตวแพทย์ (ให้จัดสรรหน้างาน) หรือจองตรงกับช่วง `EXTRA_OPEN_SLOT` (เปิดรับนัดเสริม)
6. **ส่วนที่ 6: เหตุผลเบื้องต้นและหมายเหตุภายใน**
   - `appointment_reason` (อาการ/เหตุผลการนัด — แนะนำให้กรอกชัดเจน) และ `internal_notes` (หมายเหตุสำหรับทีมคลินิก)
7. **Submit Behavior (`FORM-09`, `FORM-15`, `FORM-16`):**
   - ปุ่ม Submit (`สร้างนัดหมาย` / `บันทึกการแก้ไข`) เปิดให้กดเพื่อ Trigger Validation และเลื่อนโฟกัสไปยังช่องแรกที่ผิดพลาดพร้อม `aria-invalid` + `aria-describedby`

---

## 2. Flow B: Drag & Drop ย้ายนัดหมาย + Confirm Reschedule Dialog

```mermaid
flowchart TD
    A["Pointer Down บนการ์ดนัด (PENDING_CONFIRMATION หรือ CONFIRMED)"] -->|ขยับเกิน 6px| B["เริ่มโหมด Drag + แสดง Ghost Block ตามแนว Snap 15 นาที"]
    B --> C["Hover คอลัมน์หมอ/วัน และช่วงเวลาเป้าหมาย"]
    C --> D["รัน Availability & Conflict Evaluator"]
    D -->|มี Conflict| E["Ghost Block แสดงสถานะแดง + ข้อความสาเหตุ"]
    D -->|ว่าง/ถูกต้อง| F["Ghost Block แสดงสถานะ Primary + เวลาใหม่"]
    E -->|ปล่อยเมาส์| G["ยกเลิกการย้าย + คืนการ์ดที่เดิม + Toast แจ้งสาเหตุ"]
    F -->|ปล่อยเมาส์| H["เปิด Confirm Reschedule Dialog"]
    H -->|ยืนยัน| I["เปลี่ยนใบเดิมเป็น RESCHEDULED + สร้าง APT ใหม่ + Log Reminder (ถ้าเลือก)"]
    H -->|ยกเลิก| J["คืนการ์ดที่เดิม ไม่แก้ข้อมูล"]
```

### กฎความปลอดภัยและ Accessibility ของ Drag & Drop
1. **การ์ดที่ลากได้:** เฉพาะ `booking_status IN ('PENDING_CONFIRMATION', 'CONFIRMED')` เท่านั้น การ์ดที่ `CHECKED_IN`, `IN_SERVICE`, `COMPLETED`, `CANCELLED`, `NO_SHOW`, `RESCHEDULED` จะไม่มี Drag Handle และแสดง Tooltip เมื่อพยายามลากว่าเหตุใดจึงลากไม่ได้
2. **Boundary Guard (Day vs Week):**
   - **Day View:** ลากแนวตั้ง = เปลี่ยนเวลา (`15 นาที/ขั้น`), ลากแนวนอนข้ามคอลัมน์ = เปลี่ยน `veterinarianId` (รวมถึงย้ายไป/กลับจากคอลัมน์ `ยังไม่ระบุสัตวแพทย์`) โดยคง `durationMinutes` เดิม
   - **Week View:** ลากแนวตั้ง = เปลี่ยนเวลา, ลากแนวนอนข้ามวัน = เปลี่ยน `appointmentDate` (คง `veterinarianId` เดิม)
3. **Confirm Reschedule Dialog (`LAY-04`, `LAY-05`, `VIS-10`, `MISC-11`):**
   - แสดงการ์ดเปรียบเทียบชัดเจน: **กำหนดการเดิม** (`วัน/เวลา/หมอ`) → **กำหนดการใหม่** (`วัน/เวลา/หมอ`)
   - แสดง Checkbox `"สร้างรายการแจ้งเตือนเปลี่ยนนัดหมายให้เจ้าของ"` โดยตรวจสอบ PDPA `APPOINTMENT` Consent อัตโนมัติ (หากไม่ยินยอม จะแสดงคำเตือนและปิดส่งข้อความดิจิทัล ให้เลือกบันทึกโทรแจ้งแทน)
   - ช่อง `หมายเหตุการเลื่อนนัด` (Optional)
   - เมื่อยืนยัน:
     - ใบนัดเดิมถูกปรับ `booking_status = 'RESCHEDULED'`
     - สร้างใบนัดใหม่ `APT-{YYYY}{MM}-[A-Z]{2}{NNNN}` พร้อม `rescheduled_from_appointment_id = old.appointmentId`, `booking_status = old.bookingStatus` (หรือรีเซ็ตการยืนยันเป็น `PENDING` หากเปลี่ยนวัน/เวลาเพื่อให้โทรคอนเฟิร์มใหม่ โดยมี Switch ให้เลือก)
     - ยิง Toast แจ้งผล + ปุ่มลัดเปิดดูใบนัดใหม่
4. **Keyboard Fallback (`USAB-12`):**
   - ผู้ใช้ที่ไม่ใช้เมาส์/สัมผัสสามารถโฟกัสที่การ์ดด้วย `Tab` กด `Enter` เปิด **Detail Sheet** → กด **`เลื่อนนัด`** เพื่อเปิดโหมดเลือกวัน-เวลา-หมอผ่านฟอร์ม/ปุ่มช่วงเวลาว่าง (มีตัวเลือก Quick Preset Slots ของวันที่เลือก) แล้วบันทึกผ่าน Confirm Dialog เดียวกัน

---

## 3. Flow C: Appointment Detail Sheet, PDPA Reminders & Check-in

เมื่อคลิกการ์ดนัดหมายบนปฏิทิน หรือคลิกแถวในแท็บรายการ จะเปิด **Appointment Detail Sheet (`AppSheetContent`)**:

1. **ส่วนหัว (Summary Header):**
   - รหัสนัดหมาย `APT-...` + ปุ่มคัดลอก (`useClipboardCopy`, `FORM-02`)
   - Badges: `booking_status`, `confirmation_status`, ประเภทการนัด (`appointment_type`), ช่องทางจอง (`booking_channel`)
   - Banner เชื่อมโยงประวัติ (ถ้ามี):
     - หาก `rescheduled_from_appointment_id !== null`: แสดงลิงก์ `"เลื่อนมาจากนัด APT-..."` (คลิกเปิดดูใบเดิมได้)
     - หากสถานะปัจจุบันเป็น `RESCHEDULED`: แสดงลิงก์ `"เลื่อนไปเป็นนัด APT-..."`
     - หากเช็คอินแล้ว (`CHECKED_IN` / `IN_SERVICE` / `COMPLETED`): แสดงกล่องบัตรคิว **`Q-NNN`** + ปุ่มลัด **`ไปที่หน้าคิว (/queue)`**
2. **ข้อมูลสัตว์เลี้ยงและเจ้าของ:**
   - ชื่อสัตว์ (`Link` ไป `/pets/$petId`), ชนิด/สายพันธุ์, อายุ, ป้ายเตือนนิสัยการจับบังคับ (`NERVOUS`, `AGGRESSIVE`, `NEEDS_MUZZLE`)
   - ชื่อเจ้าของ (`Link` ไป `/owners/$ownerId`), เบอร์โทร + ปุ่มคัดลอก, สถานะความยินยอม PDPA `APPOINTMENT` (`SuccessBadge` ยินยอม / `GhostBadge` ไม่ยินยอมรับแจ้งเตือนอัตโนมัติ)
3. **การยืนยันนัดและแจ้งเตือน (`appointment_reminders`):**
   - ปุ่มอัปเดตผลติดต่อยืนยัน 3 ปุ่ม (`ลูกค้ายืนยันมา`, `ติดต่อไม่ได้`, `ลูกค้าปฏิเสธนัด` — กด `ปฏิเสธนัด` แล้วขึ้น CTA ลัด `"เลื่อนนัด"` หรือ `"ยกเลิกนัด"`)
   - ฟอร์มย่อย **ส่ง/บันทึกการแจ้งเตือน:**
     - เลือกประเภทแจ้งเตือน (`BEFORE_APPOINTMENT`, `CONFIRMATION_FOLLOW_UP`, `APPOINTMENT_UPDATE`, `APPOINTMENT_CANCELLATION`)
     - เลือกช่องทาง (`PHONE`, `LINE_OA`, `SMS`, `EMAIL`):
       - **ถ้า `consents.appointment === false`:** ช่องทาง `LINE_OA`, `SMS`, `EMAIL` จะแสดงคำอธิบายชัดเจนว่า *"เจ้าของไม่ยินยอมรับข้อความอัตโนมัติ (PDPA)"* (ไม่อนุญาตให้ส่งจริง; หากมี Job อัตโนมัติจะบันทึกสถานะ `BLOCKED_NO_CONSENT`) ส่วนช่องทาง **`PHONE`** ใช้งานได้ตามปกติเพื่อบันทึกว่าเจ้าหน้าที่ได้โทรแจ้งแล้ว
     - แสดง Timeline ประวัติแจ้งเตือนทั้งหมดของนัดนี้ (`delivery_status` Badge + เวลา `<time>` + ข้อความ)
4. **Action Footer ตามสถานะปัจจุบัน (`State Machine Guard`):**
   - **ปุ่มหลัก (Primary):**
     - `เช็คอินเข้าคิว` (แสดงเมื่อ `booking_status IN ('PENDING_CONFIRMATION', 'CONFIRMED')` และตรงกับวันนัด — คลิกแล้วให้เลือกระดับความเร่งด่วน `NORMAL` / `URGENT` / `EMERGENCY` ก่อนสร้าง `queue_entries` เลข `Q-NNN` และเปลี่ยนนัดเป็น `CHECKED_IN`)
     - หรือ `ยืนยันนัด` (หากยังไม่ถึงวันนัดและสถานะเป็น `PENDING_CONFIRMATION`)
   - **ปุ่มรอง (`Outline` / `Ghost` / `DropdownMenu`):**
     - `แก้ไขรายละเอียด` (แก้บริการ/หมอ/เหตุผล/หมายเหตุ เมื่อสถานะเป็น `PENDING_CONFIRMATION` หรือ `CONFIRMED`)
     - `เลื่อนนัด` (เลือกวัน/เวลา/หมอใหม่ → Confirm Reschedule)
     - `บันทึกไม่มาตามนัด (No-Show)` (แสดงเมื่อ `PENDING_CONFIRMATION` หรือ `CONFIRMED` และถึง/เลยเวลานัดแล้ว — กรอก `no_show_notes`)
     - `ยกเลิกนัด` (`variant="destructive"` — เปิด Dialog บังคับเลือก `cancellation_type` และกรอก `cancellation_reason`)

---

## 4. Flow D: จัดการบล็อกเวลาสัตวแพทย์ (`veterinarian_schedule_exceptions`)

เปิดจากปุ่ม **`บล็อกเวลาสัตวแพทย์`** ใน Header Actions หรือจากการคลิกบล็อกบนปฏิทิน:
1. แสดงรายการบล็อกเวลาของวันที่เลือก (หรือตัวกรองหมอ/วันที่)
2. ฟอร์มสร้าง/แก้ไขบล็อกเวลา:
   - เลือกสัตวแพทย์, ประเภทข้อยกเว้น (`SURGERY_BLOCK`, `EMERGENCY_BUFFER`, `BREAK`, `NO_BOOKING_SLOT`, `EXTRA_OPEN_SLOT`), วันที่, เวลาเริ่ม–สิ้นสุด, เหตุผล
   - **Conflict Check Guard:** หากสร้างบล็อกปิดเวลา (`SURGERY_BLOCK`, `EMERGENCY_BUFFER`, `BREAK`, `NO_BOOKING_SLOT`) ทับกับนัดหมายที่มีอยู่แล้ว ระบบจะแสดง `Alert` รายชื่อนัดหมายที่ได้รับผลกระทบ (เช่น `APT-... น้องมีตังค์ 10:00–10:30 น.`) เพื่อให้เจ้าหน้าที่กดข้ามไป **เลื่อนนัด / เปลี่ยนหมอ** ได้ทันที (ไม่ปล่อยนัดค้างชนกันเงียบๆ)
3. การยกเลิกบล็อกเวลา: ปรับ `status = 'CANCELLED'` (ไม่ลบประวัติทิ้ง) และเปิดสล็อตเวลาบนปฏิทินกลับมาว่างทันที

---

## 5. Flow E: คิวติดตามนัดซ้ำ & วัคซีน (`Recall Sheet`)

เปิดจากปุ่ม **`คิวติดตามนัดซ้ำ & วัคซีน`** ใน Header Actions (Badge แสดงจำนวนรายการที่ `PENDING` / `OVERDUE` / `DUE`):
- **แท็บ 1: `นัดติดตามอาการ` (`clinical.follow_ups`):**
  - แสดงรายการ `status = 'PENDING'` (เรียงวันที่แนะนำ `recommended_date` เก่าสุด/เลยกำหนดขึ้นก่อน)
  - แสดง: ชื่อสัตว์ + ชนิด, ชื่อเจ้าของ + เบอร์โทร copy, Badge PDPA `APPOINTMENT`, ประเภทติดตาม (`RECHECK`, `SUTURE_REMOVAL`, `LAB_RECHECK`, `VACCINE_NEXT`, `PHONE_CHECK`), เหตุผลจากหมอ
  - Actions:
    1. **`จองนัดหมายเลย`** → เปิด `AppointmentBookingSheet` Pre-fill ข้อมูล + เมื่อจองสำเร็จจะเปลี่ยน `follow_up.status = 'SCHEDULED'` และเชื่อม `linked_appointment_id`
    2. **`บันทึกโทรติดตาม (PHONE_CHECK / ติดต่อแล้ว)`** → บันทึก Log ติดตามผล
    3. **`ปิดรายการ / ไม่สะดวกมานัด`** → ยืนยันเปลี่ยน `status = 'CANCELLED'` พร้อมเหตุผล
- **แท็บ 2: `วัคซีน & ป้องกันปรสิต` (`clinical.vaccination_plans`):**
  - แสดงรายการ `plan_status IN ('OVERDUE', 'DUE', 'PLANNED')` ของสัตว์ที่ยังไม่เสียชีวิต (`status !== 'DECEASED'`) เรียง `OVERDUE` → `DUE` → `PLANNED`
  - แสดงชื่อโปรแกรม (`item_name`, `dose_sequence`), โรคเป้าหมาย (`target_diseases`), วันครบกำหนด (`planned_due_date`), ช่วงวันที่ฉีดได้ (`earliest_valid_date` – `latest_valid_date`), สถานะ PDPA
  - Actions:
    1. **`จองนัดฉีดวัคซีน`** → เปิด `AppointmentBookingSheet` Pre-fill ประเภท `VACCINATION` + วันที่ + เชื่อม `linked_appointment_id` บน `vaccination_plans`
    2. **`ข้ามรอบนี้ (SKIPPED)`** → กรอก `skip_or_cancel_reason` แล้วเปลี่ยนเป็น `SKIPPED`

---

## 6. Flow F: URL Search Params & Cross-Route Deep-Link

รองรับ `appointmentsRouteSearchSchema` เพื่อเชื่อมตรงจากหน้าอื่นและเก็บมุมมองเมื่อ Refresh:

| Query Param | Type | ตัวอย่าง / ความหมาย |
| :--- | :--- | :--- |
| `view` | `"calendar" \| "list"` | แท็บหลัก (Default: `"calendar"`) |
| `calendarMode` | `"day" \| "week" \| "month"` | มุมมองปฏิทินย่อย (Default: `"day"`) |
| `date` | `YYYY-MM-DD` | วันที่กำลังดูบนปฏิทิน (Default: วันปัจจุบัน `Asia/Bangkok`) |
| `vetId` | `number \| "UNASSIGNED"` | โฟกัสสัตวแพทย์เฉพาะเมื่อลิงก์เข้ามา |
| `appointmentId` | `number` | เปิด `AppointmentDetailSheet` ของนัดหมายนั้นทันที |
| `openCreate` | `boolean` | เปิด `AppointmentBookingSheet` ทันที |
| `petId` | `number` | Pre-select สัตว์เลี้ยงใน Booking Sheet |
| `followUpId` | `number` | Pre-fill การจองจาก `clinical.follow_ups` |
| `vaccinePlanId` | `number` | Pre-fill การจองจาก `clinical.vaccination_plans` |

**การเชื่อมกับ Route อื่น:**
- **`/pets/$petId` (`PetVaccinePlansCard`):** กด `"นัดฉีดวัคซีน"` → Navigate มาที่ `/appointments?openCreate=true&petId=...&vaccinePlanId=...&date=...` และกด `"ดูนัดหมาย"` → Navigate มาที่ `/appointments?appointmentId=...&date=...`
- **`/queue` (`TodayAppointmentsSheet` / Detail):** กดดูในปฏิทินนัดหมาย → Navigate มาที่ `/appointments?appointmentId=...&date=...`
