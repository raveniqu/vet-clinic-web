# 00 — Master User Journey Map & Domain Coverage Blueprint

> [!NOTE]
> **อัปเดตล่าสุด (ถอดระบบ Queue):** ระบบยกเลิกหน้า `/queues`, ตาราง `appointment.queue_entries`, บัตรคิว `Q-xxx` และสถานะ `CHECKED_IN` แล้ว โดยรวม Flow เข้าหน้า `/appointments` (ปุ่ม "นัดหมายวันนี้" และ Split Button "สร้างนัดหมายใหม่ ▾" → Walk-in / รับเคสฉุกเฉินด่วน) และใช้ 4 ขั้นตอน `จองนัด → ยืนยันนัด → เข้าตรวจ → ปิดเคส` เชื่อมตรงกับ `Encounter` ดูสเปกล่าสุดที่ [02.Appointment_Management.md](../BusinessDomain/02.Appointment_Management.md) และ [02.appointment.md](../Database/02.appointment.md)

> **วัตถุประสงค์:** เอกสารแม่บท (Master Map) สำหรับวางแผน ออกแบบประสบการณ์ผู้ใช้ (UX) และเชื่อมโยงกระบวนการทำงานข้ามโดเมนของระบบบริหารจัดการคลินิกสัตวแพทย์ เพื่อใช้เป็น **Product & UX Roadmap** ก่อนการพัฒนาหน้าจอและ API ในแต่ละเฟส
>
> **ขอบเขตระบบ (System Scope):** คลินิกสัตวแพทย์เดี่ยว 1 สาขา — **Staff-only 100%** (ไม่มีพอร์ทัลลูกค้าล็อกอิน) • **No IPD** (ไม่รองรับสัตว์ป่วยในค้างคืน หากวิกฤตให้ออกใบส่งต่อโรงพยาบาลสัตว์ภายนอก) • **No Grooming** (โฟกัสบริการทางการแพทย์) • **Full Payment POS** (ชำระเต็มจำนวนหน้างาน รองรับ Split Payment ไม่มีมัดจำ/ลูกหนี้/แต้มสะสม)
>
> **เอกสารอ้างอิงหลัก:**
> - ข้อกำหนดธุรกิจ: [`docs/BusinessDomain/`](../BusinessDomain/) (Domain 01–06)
> - โครงสร้างฐานข้อมูล: [`docs/Database/`](../Database/) (Domain 00–06 รวม **64 ตาราง**, ไม่รวม `_archive`)

---

## 1. โครงสร้างเอกสารใน `docs/user-journeys/`

```text
docs/user-journeys/
├── 00-master-journey-map.md          # (ฉบับนี้) ภาพรวม 12 Journeys, นโยบายข้ามโดเมน, Coverage 64 ตาราง, Roadmap
├── 01-personas-and-roles.md          # บุคลิกผู้ใช้งาน (4 Staff Roles + External Customer/Pet), Cast of Characters, RBAC Matrix
└── journeys/
    ├── J01-clinic-day0-setup.md                  # [กลุ่ม A] ตั้งค่าคลินิก พนักงาน บริการ ราคา แล็บ สินค้า
    ├── J02-purchasing-receiving-inventory.md     # [กลุ่ม A] สั่งซื้อ (PO) ตรวจรับ (GR) ล็อต FEFO ปรับสต็อก
    ├── J03-schedule-leave-clinic-disruption.md   # [กลุ่ม A] ตารางเวร บล็อกเวลา วันลา ปิดคลินิกฉุกเฉิน
    ├── J04-daily-closing-refund-audit.md         # [กลุ่ม A] ปิดยอดวัน ยกเลิกบิล คืนเงิน แก้เวชระเบียน Audit
    ├── J05-first-visit-walkin-vaccination.md     # [กลุ่ม B] Walk-in ครั้งแรก & ฉีดวัคซีน (ชาตรี & ม็อคค่า ครั้งที่ 1)
    ├── J06-recall-appointment-booster-visit.md   # [กลุ่ม B] Recall นัดหมาย & เข็มกระตุ้น (ชาตรี & ม็อคค่า 1 เดือนถัดมา)
    ├── J07-general-opd-prescription-dispensing.md # [กลุ่ม B] ตรวจโรคทั่วไป แพ้ยา สั่งยา (Rx) & จัดจ่ายยา FEFO
    ├── J08-diagnostic-lab-imaging.md             # [กลุ่ม B] ตรวจเลือด/ชุดตรวจเร็ว/X-ray/ส่งแล็บนอก & รับรองผล
    ├── J09-surgery-dental-day-recovery.md        # [กลุ่ม C] ประเมินราคา ใบยินยอม ผ่าตัด/ทันตกรรม พักฟื้นวันเดียว
    ├── J10-emergency-walkin-referral.md          # [กลุ่ม C] เคสฉุกเฉิน ลัดคิว ช่วยชีวิต & ใบส่งต่อ รพ.สัตว์ภายนอก
    ├── J11-counter-otc-retail-sale.md            # [กลุ่ม C] ขายสินค้าหน้าร้าน (OTC) ไม่เปิดเคสตรวจ
    └── J12-special-owner-pet-lifecycle.md        # [กลุ่ม C] นิติบุคคล 1:N สัตว์ดุ เปลี่ยนเจ้าของ สูญหาย เสียชีวิต
```

---

## 2. นโยบายทางธุรกิจและหลักการออกแบบข้ามโดเมน (Agreed Cross-Domain Policies)

หลักการทั้ง 6 ข้อนี้เป็นข้อตกลงร่วมกันจากการกลั่นกรอง Domain + Database + UX Architecture เพื่อให้ทุก Journey (`J-01` – `J-12`) ทำงานสอดคล้องกันโดยไม่ขัดแย้ง:

| รหัส | นโยบาย | รายละเอียดและผลต่อการออกแบบ UX / ระบบ |
| :--- | :--- | :--- |
| **P-01** | **Dual-Layer Persona Architecture** | ทุกไฟล์ Journey เล่าเส้นทางหลักผ่าน **Mode 1: คลินิกขนาดเล็ก (`CLINIC_OWNER` น.สพ. สมศักดิ์ ทำครบทุกขั้นตอนไม่ติดสิทธิ์ + เจ้าของ/สัตว์เลี้ยง)** เพื่อให้ Flow กระชับและครบทุกโมดูล จากนั้นแนบ **Mode 2: Multi-Role Handoff & Approval Matrix** แยก 4 บทบาท (`RECEPTIONIST`, `VET_ASSISTANT`, `VETERINARIAN`, `CLINIC_OWNER`) ท้ายเอกสารเพื่อรองรับการพัฒนาสิทธิ์ในอนาคต |
| **P-02** | **Contextual Fast-Track บนหน้าจอมาตรฐาน** | ใช้ชุดหน้าจอและตารางฐานข้อมูลชุดเดียวทั้งคลินิกเล็กและทีมใหญ่ (ไม่แยกโหมด Quick Wizard ต่างหาก) แต่เพิ่ม **ปุ่มส่งต่ออัตโนมัติในคลิกเดียว (1-Click Contextual Handoff)** เช่น สร้างสัตว์ใหม่เสร็จ → *"เปิดห้องตรวจทันที"* (สร้าง `queue_entries` สถานะ `IN_SERVICE` + เปิด `encounters` พร้อมกัน), บันทึกฉีดวัคซีน → ตัดสต็อก FEFO (`IN_CLINIC_USE`) อัตโนมัติ, ปิดเคส → *"ไปหน้าคิดเงินเคสนี้เลย"* (พรีโหลดรายการเข้าบิลทันที) เพื่อลด Context Switching ตามหลัก `Flow`, `Fitts's Law`, `Tesler's Law` และ `Working Memory` |
| **P-03** | **Hybrid Pricing & `is_billable` Guard (`IN_CLINIC_USE` ↔ Billing)** | ป้องกันการคิดเงินซ้ำระหว่าง Domain 03 กับ Domain 04 ด้วยคอลัมน์ **`pharmacy.dispensing_items.is_billable` (`BOOLEAN NOT NULL DEFAULT TRUE`)** พร้อม Smart Defaults:<br>1. **วัคซีน (`J-05`, `J-06`):** คิดราคาเหมาต่อเข็ม 1 บรรทัดบนบิล (`VACCINATION` จาก `core.service_prices`) โดยหลังบ้านตัดสต็อกขวดวัคซีนและไซริงค์ผ่าน `IN_CLINIC_USE` และตั้ง **`is_billable = FALSE`** อัตโนมัติ (ตัดสต็อก FEFO + เก็บต้นทุนโดยไม่ขึ้นบิลซ้ำ)<br>2. **ยาฉีดรักษาโรค / น้ำเกลือ / ยาสลบที่คิดเพิ่ม:** แยกค่าหัตถการ (`CLINICAL_SERVICE`/`SURGERY`) + ตัดสต็อก `IN_CLINIC_USE` ที่ตั้ง **`is_billable = TRUE`** ส่งเข้าบิลเป็น `DISPENSED_MED` ตามจำนวนจริง<br>3. **ยากลับบ้าน (`PRESCRIPTION`) และขายปลีก (`OTC_SALE`):** ตั้ง **`is_billable = TRUE`** เสมอ • Billing Engine ดึงจาก `dispensing_items` เฉพาะแถวที่ `is_billable = TRUE` เท่านั้น |
| **P-04** | **Auto-Plan + 1-Click Follow-up Booking** | เมื่อบันทึกวัคซีนที่มีเข็มถัดไปหรือสั่งติดตามอาการ ระบบสร้าง `clinical.vaccination_plans` / `clinical.follow_ups` ให้อัตโนมัติเป็นฐาน Recall เสมอ และหน้าจบเคส/ชำระเงินมีปุ่มลัด **"ลงวัน-เวลานัดหมายทันที"** ให้เลือกได้ 2 ทาง: (ก) ลูกค้าสะดวกนัดเลย → สร้าง `appointment.appointments` ผูก `linked_appointment_id` ทันที หรือ (ข) ลูกค้ายังไม่แน่ใจตาราง → ปล่อยเข้าคิว Recall (`PLANNED` → `DUE` → `OVERDUE`) เพื่อให้คลินิกติดต่อนัดใกล้ถึงกำหนด |
| **P-05** | **Digital SSOT + Physical Booklet ควบคู่กัน** | ยึดสมุดวัคซีนดิจิทัล (`clinical.vaccination_records` + `vaccination_plans`) เป็น **Single Source of Truth (SSOT)** ส่วน **สมุดพกสัตว์เลี้ยงกระดาษ** เป็น Physical Companion ที่คลินิกออกให้ตอนมาครั้งแรก (ไม่บังคับตัดสต็อกเป็นสินค้าเว้นแต่คลินิกตั้งค่าคิดเงิน) และรองรับกรณีลูกค้าลืมพกสมุดในครั้งถัดไปได้ 100% พร้อมพิมพ์ใบรับรองวัคซีน (`clinical.medical_documents`: `VACCINATION_CERTIFICATE`) เมื่อต้องการ |
| **P-06** | **Domain Boundaries & Safety Guardrails** | - **จุดชั่งน้ำหนัก & Vitals (SSOT เดียว ไม่ซิงค์ 2 ตาราง):** น้ำหนักตัวใช้ `owner.pet_weights` ใน Domain 01 เป็นแหล่งความจริงเดียว (ชั่งได้ทั้งตอนลงทะเบียน แท็บน้ำหนักสัตว์ และหน้าห้องตรวจ Domain 03) ส่วนสัญญาณชีพอื่นอยู่ที่ `clinical.vital_signs` ใน Domain 03 (ไม่มีฟิลด์ `weight_kg`) และไม่ทำ Triage ใน Domain 02<br>- **Two-Stage Intake + Clinical Promotion (แยก 2 ขยัก):** ขยักที่ 1 เก็บคำบอกเล่าแรกรับจากเจ้าของแบบ Write-Once บน `owner.pets` (`initial_allergy_history` / `initial_medical_history` — ห้ามแก้ตอน Edit) → ขยักที่ 2 สัตวแพทย์เห็นกล่องเตือนในห้องตรวจครั้งแรกแล้วกดคัดแยก/ยืนยันเป็นรายการย่อยลง `clinical.pet_allergies` & `clinical.pet_chronic_conditions` (SSOT — ห้ามเขียนคำวินิจฉัยกลับไปทับ `owner.pets`); หากยังไม่ประเมินคงสถานะ `UNASSESSED` เสมอ ห้ามสมมติว่า `NO_KNOWN_ALLERGIES`<br>- **Consent & Privacy Guard:** `PRIVACY_POLICY` บังคับยอมรับก่อนเปิดประวัติ; `APPOINTMENT` สมัครใจและคุมการส่งแจ้งเตือนอัตโนมัติ (หากไม่ยินยอมให้ตั้ง `BLOCKED_NO_CONSENT` และห้ามส่งดิจิทัลอัตโนมัติ)<br>- **Clinical Immutability:** ปิดเคสแล้ว (`CLOSED`) ห้ามแก้ทับ ต้องบันทึกผ่าน `clinical_amendments`; บิลที่จ่ายแล้ว (`PAID`) ห้ามแก้ทับ ต้องคืนเงินผ่าน `billing.refunds` ที่เจ้าของคลินิกอนุมัติ |

---

## 3. แผนภาพภาพรวมระบบนิเวศ User Journeys ข้ามโดเมน (End-to-End Ecosystem)

```mermaid
flowchart TB
    subgraph GRP_A["กลุ่ม A: ตั้งค่าเริ่มต้นและปฏิบัติการหลังบ้าน (Domains 00, 04, 06)"]
        J01["J-01: Clinic Day-0 Setup<br/>ข้อมูลคลินิก / พนักงาน / บริการ / สินค้า"]
        J02["J-02: Purchasing & Inventory<br/>PO -> อนุมัติ -> ตรวจรับ GR (FEFO) -> ปรับสต็อก"]
        J03["J-03: Schedule & Disruption<br/>เวร / บล็อกเวลา / วันลา / ปิดคลินิก"]
        J04["J-04: Daily Closing & Governance<br/>ปิดยอดวัน / คืนเงิน / Amendment / Audit"]
    end

    subgraph GRP_B["กลุ่ม B: งานบริการหน้างานหลัก OPD & ป้องกันโรค (Domains 01-05)"]
        J05["J-05: Walk-in ครั้งแรก & วัคซีน<br/>ลงทะเบียน -> คิว -> ตรวจ/ฉีด FEFO -> บิล/สมุดพก"]
        J06["J-06: Recall, นัดหมาย & เข็มกระตุ้น<br/>แผน DUE -> แจ้งเตือนตามความยินยอม -> Check-in -> ฉีดซ้ำ"]
        J07["J-07: OPD ตรวจป่วย & จ่ายยา<br/>Vitals/SOAP/แพ้ยา -> ใบสั่งยา Rx -> จ่ายยา FEFO -> บิล"]
        J08["J-08: Diagnostic Lab & Imaging<br/>สั่งตรวจ/แล็บนอก -> พักคิว/รอผล -> แนบผล -> รับรองผล"]
    end

    subgraph GRP_C["กลุ่ม C: เคสซับซ้อน ความเสี่ยงสูง และเคสพิเศษ"]
        J09["J-09: Surgery, Dental & Day-Recovery<br/>ใบประเมินราคา -> ใบยินยอม -> ผ่าตัด/ยาสลบ -> กลับวันเดียว"]
        J10["J-10: Emergency Walk-in & Referral<br/>ลัดคิวฉุกเฉิน -> ช่วยชีวิต -> ใบส่งต่อ รพ.สัตว์นอก"]
        J11["J-11: Counter OTC Retail Sale<br/>ขายสินค้าปลีกหน้าร้าน (ตัดสต็อก OTC -> บิล POS)"]
        J12["J-12: Special Owner/Pet Lifecycle<br/>นิติบุคคล / 1:N / สัตว์ดุ / เปลี่ยนเจ้าของ / สูญหาย / เสียชีวิต"]
    end

    J01 --> J02
    J01 --> J03
    J01 --> J05
    J02 -. "สต็อกล็อต FEFO (วัคซีน/ยา/OTC)" .-> J05
    J02 -. "สต็อกล็อต FEFO" .-> J07
    J02 -. "สต็อกล็อต FEFO" .-> J09
    J02 -. "สต็อก OTC" .-> J11

    J03 -. "เวลาว่างหมอ & วันปิดคลินิก" .-> J06
    J03 -. "SURGERY_BLOCK" .-> J09

    J05 -- "สร้างแผนวัคซีน + นัดรอบถัดไป" --> J06
    J05 -. "พบอาการป่วย/ต้องตรวจเพิ่ม" .-> J07
    J07 <--> J08
    J07 -- "ต้องผ่าตัด/ทำฟัน" --> J09
    J08 -- "ผลเลือดก่อนผ่าตัด" --> J09
    J09 -- "นัดตัดไหม (SUTURE_REMOVAL)" --> J06
    J09 -. "ภาวะแทรกซ้อนต้องแอดมิท" .-> J10
    J12 -. "นิติบุคคล / สัตว์ดุ / เสียชีวิต คุมกฎทุกเคส" .-> J05
    J12 -. "ระงับนัด & แผนวัคซีนเมื่อ DECEASED" .-> J06

    J05 --> J04
    J06 --> J04
    J07 --> J04
    J08 --> J04
    J09 --> J04
    J10 --> J04
    J11 --> J04
```

---

## 4. สารบัญ Master User Journeys (12 เคส ใน 3 กลุ่มหลัก)

สถานะ UI ปัจจุบันอ้างอิงจากโมดูลที่มีอยู่จริงใน `src/client/features/` (`auth`, `workspace`, `owners`, `pets`, `appointments`, `queue`) เพื่อใช้วาง Roadmap การพัฒนาในเฟสถัดไป:

### กลุ่ม A: ตั้งค่าเริ่มต้นและปฏิบัติการหลังบ้าน (Setup & Back-Office)

| รหัส | ชื่อ Journey | โดเมนที่เกี่ยวข้อง | ตัวละครหลัก (Mode 1 → Mode 2) | สถานะเอกสาร | ความพร้อม UI ปัจจุบัน |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **J-01** | **[Clinic Day-0 Setup & Master Data](./journeys/J01-clinic-day0-setup.md)** | `00`, `01`, `03`, `04`, `06` | น.สพ. สมศักดิ์ (`CLINIC_OWNER`) *(กำหนดค่าระบบทั้งหมด)* | **เสร็จสมบูรณ์ (Wave 3)** | ยังไม่เริ่ม (`settings`, `staff`, `inventory` master) |
| **J-02** | **[Purchasing, Receiving & Stock Control](./journeys/J02-purchasing-receiving-inventory.md)** | `04`, `00` | น.สพ. สมศักดิ์ (`CLINIC_OWNER`) *(Mode 2: `VET_ASSISTANT` ร่าง PO/รับของ GR/นับสต็อก → `CLINIC_OWNER` อนุมัติ)* | **เสร็จสมบูรณ์ (Wave 3)** | ยังไม่เริ่ม (`inventory/purchasing`, `stock-control`) |
| **J-03** | **[Schedule, Leave & Clinic Disruption](./journeys/J03-schedule-leave-clinic-disruption.md)** | `00`, `02`, `06` | น.สพ. สมศักดิ์ (`CLINIC_OWNER`) *(Mode 2: พนักงานยื่นลา → `CLINIC_OWNER` อนุมัติ → `RECEPTIONIST` ย้าย/เลื่อนนัด)* | **เสร็จสมบูรณ์ (Wave 3)** | บางส่วน (`appointments` schedule exceptions มีสเปกแล้ว; `staff/schedules`, `leaves`, `closures` ยังไม่เริ่ม) |
| **J-04** | **[Daily Cash Closing, Refund & Audit](./journeys/J04-daily-closing-refund-audit.md)** | `00`, `03`, `04`, `05`, `06` | น.สพ. สมศักดิ์ (`CLINIC_OWNER`) *(Mode 2: `RECEPTIONIST` ส่งยอด/ขอคืนเงิน → หมอเพิ่ม Amendment → `CLINIC_OWNER` อนุมัติ/ตรวจ Audit)* | **เสร็จสมบูรณ์ (Wave 3)** | ยังไม่เริ่ม (`billing/daily-closing`, `refunds`, `approvals`, `audit`) |

### กลุ่ม B: งานบริการหน้างานหลัก — OPD และเวชศาสตร์ป้องกัน (Core Clinical & Preventive)

| รหัส | ชื่อ Journey | โดเมนที่เกี่ยวข้อง | ตัวละครหลัก (Mode 1 → Mode 2) | สถานะเอกสาร | ความพร้อม UI ปัจจุบัน |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **J-05** | **[First-Time Walk-in & Vaccination / Preventive Care](./journeys/J05-first-visit-walkin-vaccination.md)** | `01`, `02`, `03`, `04`, `05` | น.สพ. สมศักดิ์ (`CLINIC_OWNER`) + คุณชาตรี & ม็อคค่า *(Mode 2: `RECEPTIONIST` → `VET_ASSISTANT` → `VETERINARIAN` → `RECEPTIONIST`)* | **เสร็จสมบูรณ์ (Wave 1)** | ครึ่งแรกพร้อม (`owners`, `pets`, `queue`) • ครึ่งหลังรอพัฒนา (`clinical`, `pharmacy`, `billing`) |
| **J-06** | **[Recall, Appointment Lifecycle & Booster Visit](./journeys/J06-recall-appointment-booster-visit.md)** | `01`, `02`, `03`, `04`, `05` | น.สพ. สมศักดิ์ (`CLINIC_OWNER`) + คุณชาตรี & ม็อคค่า *(Mode 2: `RECEPTIONIST` Recall/Check-in → `VET_ASSISTANT` → `VETERINARIAN` → `RECEPTIONIST`)* | **เสร็จสมบูรณ์ (Wave 1)** | ครึ่งแรกพร้อม (`appointments`, `queue`, `pets`) • ครึ่งหลังรอพัฒนา (`clinical`, `pharmacy`, `billing`) |
| **J-07** | **[General Illness OPD, Prescription & Dispensing](./journeys/J07-general-opd-prescription-dispensing.md)** | `01`, `02`, `03`, `04`, `05` | น.สพ. สมศักดิ์ (`CLINIC_OWNER`) + คุณเมย์ & ถุงเงิน *(Mode 2: ครบ 4 บทบาท รวมห้องยา `VET_ASSISTANT`)* | **เสร็จสมบูรณ์ (Wave 2)** | มีเฉพาะ Intake/Queue • ส่วน `clinical` + `pharmacy` + `billing` รอพัฒนา |
| **J-08** | **[Diagnostic Lab & Imaging Workflow](./journeys/J08-diagnostic-lab-imaging.md)** | `02`, `03`, `05` | น.สพ. สมศักดิ์ (`CLINIC_OWNER`) + คุณเมย์ & ถุงเงิน *(Mode 2: `VETERINARIAN` สั่ง/รับรองผล ↔ `VET_ASSISTANT` เก็บตัวอย่าง/ลงผล/แนบไฟล์)* | **เสร็จสมบูรณ์ (Wave 2)** | ยังไม่เริ่ม (`clinical` lab/imaging + `billing`) |

### กลุ่ม C: เคสซับซ้อน ความเสี่ยงสูง และเคสพิเศษ (Complex, High-Risk & Edge Cases)

| รหัส | ชื่อ Journey | โดเมนที่เกี่ยวข้อง | ตัวละครหลัก (Mode 1 → Mode 2) | สถานะเอกสาร | ความพร้อม UI ปัจจุบัน |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **J-09** | **[Surgery, Dental & Same-Day Recovery (No IPD)](./journeys/J09-surgery-dental-day-recovery.md)** | `02`, `03`, `04`, `05` | น.สพ. สมศักดิ์ (`CLINIC_OWNER`) + คุณต้น & บราวนี่ *(Mode 2: `RECEPTIONIST` ใบประเมินราคา → `VETERINARIAN` + `VET_ASSISTANT` ผ่าตัด/พักฟื้น)* | **เสร็จสมบูรณ์ (Wave 4)** | ยังไม่เริ่ม (`estimates`, `surgeries`, `monitoring`) |
| **J-10** | **[Emergency Walk-in & External Referral](./journeys/J10-emergency-walkin-referral.md)** | `01`, `02`, `03`, `04`, `05` | น.สพ. สมศักดิ์ (`CLINIC_OWNER`) + คุณเอก & เฉาก๊วย *(Mode 2: `RECEPTIONIST` รับข้อมูลย่อ 15 วิ + ธง `EMERGENCY` → ทีมแพทย์ช่วยชีวิต/ใบส่งตัว)* | **เสร็จสมบูรณ์ (Wave 4)** | มีเฉพาะธงคิว `EMERGENCY` ใน `queue` • ส่วนข้อมูลย่อฉุกเฉิน/ส่งต่อรอพัฒนา |
| **J-11** | **[Counter OTC Retail Sale (No Encounter)](./journeys/J11-counter-otc-retail-sale.md)** | `01`, `04`, `05` | น.สพ. สมศักดิ์ (`CLINIC_OWNER`) + ลูกค้า Walk-in / คุณชาตรี *(Mode 2: `RECEPTIONIST` ขายจบหน้าเคาน์เตอร์)* | **เสร็จสมบูรณ์ (Wave 2)** | ยังไม่เริ่ม (`pharmacy` OTC + `billing` POS) |
| **J-12** | **[Special Owner/Pet Lifecycle & Edge Cases](./journeys/J12-special-owner-pet-lifecycle.md)** | `00`, `01`, `02`, `03`, `05` | น.สพ. สมศักดิ์ (`CLINIC_OWNER`) + มูลนิธิบ้านหมาจร (`JURISTIC`) / คุณแป้ง *(Mode 2: `RECEPTIONIST` + `CLINIC_OWNER`)* | **เสร็จสมบูรณ์ (Wave 4)** | ส่วนใหญ่มีแล้วใน `owners`/`pets` • ขาดโอนเปลี่ยนเจ้าของ, Cascade `DECEASED`/`LOST`, Batch POS & `FULL_TAX_INVOICE` |

---

## 5. ตารางตรวจสอบความครอบคลุมฐานข้อมูลครบทั้ง 64 ตาราง (Database Coverage Matrix)

> สัญลักษณ์: **ตัวหนา (`J-XX`)** = Journey หลักที่สร้าง/บริหารจัดการข้อมูลตารางนั้น (Primary Write Owner) • ตัวปกติ = Journey ที่อ่าน อ้างอิง หรืออัปเดตสถานะร่วม (Read / Secondary Update)

### Domain 00: `core` Schema (7 ตาราง)
| # | ชื่อตาราง | หน้าที่หลัก | Journeys ที่ครอบคลุม |
| :---: | :--- | :--- | :--- |
| 1 | `core.clinic_profile` | โปรไฟล์คลินิกเดี่ยว, ใบอนุญาตสถานพยาบาล, ตั้งค่า VAT | **J-01**, J-04, J-05, J-07, J-11, J-12 |
| 2 | `core.clinic_business_hours` | เวลาเปิด-ปิดทำการประจำสัปดาห์ | **J-01**, J-03, J-06 |
| 3 | `core.clinic_closures` | วันหยุดนักขัตฤกษ์ / วันปิดปรับปรุง / ปิดฉุกเฉิน | **J-01**, **J-03**, J-06 |
| 4 | `core.service_categories` | หมวดหมู่บริการทางการแพทย์ 11 หมวด | **J-01**, J-06 |
| 5 | `core.service_catalogs` | ทะเบียนรายการบริการและระยะเวลามาตรฐาน | **J-01**, J-05, J-06, J-07, J-08, J-09 |
| 6 | `core.service_prices` | ราคามาตรฐานบริการตามช่วงเวลาบังคับใช้ | **J-01**, J-05, J-06, J-07, J-08, J-09, J-10 |
| 7 | `core.audit_logs` | ประวัติการเปลี่ยนแปลงข้อมูลสำคัญแบบ Append-only | **J-04**, J-01, J-02, J-03, **J-12** |

### Domain 01: `owner` Schema (7 ตาราง)
| # | ชื่อตาราง | หน้าที่หลัก | Journeys ที่ครอบคลุม |
| :---: | :--- | :--- | :--- |
| 8 | `owner.owners` | ข้อมูลหลักเจ้าของสัตว์ (`INDIVIDUAL` / `JURISTIC`, Soft Delete) | **J-05**, **J-12**, J-06, J-07, J-09, J-10, J-11 |
| 9 | `owner.owner_addresses` | ที่อยู่ปัจจุบัน (`RESIDENTIAL`) และที่อยู่ออกใบกำกับภาษี (`BILLING`) | **J-05**, **J-12**, J-07, J-11 |
| 10 | `owner.owner_consents` | ประวัติความยินยอมและข้อมูลส่วนบุคคล (`PRIVACY_POLICY`, `APPOINTMENT`) Append-only | **J-05**, **J-06**, J-10, J-12 |
| 11 | `owner.species` | ทะเบียนชนิดสัตว์ (`CANINE`, `FELINE`, `EXOTIC`) | **J-01**, **J-05**, J-12 |
| 12 | `owner.breeds` | ทะเบียนสายพันธุ์สัตว์ (รองรับเพิ่มกำหนดเอง) | **J-01**, **J-05**, J-12 |
| 13 | `owner.pets` | ข้อมูลหลักสัตว์เลี้ยง, นิสัยจับบังคับ, ไมโครชิป, สถานะสัตว์ | **J-05**, **J-12**, J-06, J-07, J-08, J-09, J-10 |
| 14 | `owner.pet_weights` | ประวัติน้ำหนักอนุกรมเวลา (SSOT: ลงทะเบียน + แท็บน้ำหนัก + ห้องตรวจ) | **J-05**, **J-06**, J-07, J-09 |

### Domain 02: `appointment` Schema (5 ตาราง)
| # | ชื่อตาราง | หน้าที่หลัก | Journeys ที่ครอบคลุม |
| :---: | :--- | :--- | :--- |
| 16 | `appointment.appointments` | นัดหมายล่วงหน้า, ยืนยัน, เลื่อนนัด, ยกเลิก, No-Show | **J-06**, **J-03**, J-05, J-09, J-12 |
| 17 | `appointment.appointment_services` | รายการบริการที่จองพร้อม Snapshot ชื่อและระยะเวลา | **J-06**, J-05, J-09 |
| 18 | `appointment.veterinarian_schedule_exceptions` | ช่วงบล็อกเวลาหมอ (`SURGERY_BLOCK`, `BREAK`, `EXTRA_OPEN_SLOT`) | **J-03**, **J-09**, J-06 |
| 19 | `appointment.queue_entries` | คิวรายวันรวม (`APPOINTMENT` + `WALK_IN`) พร้อมธงความเร่งด่วน | **J-05**, **J-06**, **J-07**, **J-08**, **J-10**, J-09 |
| 20 | `appointment.appointment_reminders` | ประวัติการแจ้งเตือนนัดหมายพร้อมตรวจความยินยอมและข้อมูลส่วนบุคคล | **J-06**, **J-03**, J-12 |

### Domain 03: `clinical` Schema (21 ตาราง)
| # | ชื่อตาราง | หน้าที่หลัก | Journeys ที่ครอบคลุม |
| :---: | :--- | :--- | :--- |
| 21 | `clinical.encounters` | เคสตรวจรักษาแต่ละครั้งและสถานะประเมินความปลอดภัยแรกรับ | **J-05**, **J-06**, **J-07**, **J-08**, **J-09**, **J-10** |
| 22 | `clinical.vital_signs` | สัญญาณชีพแรกรับและต่อเนื่อง (Temp/HR/RR/MM/CRT/BCS/Pain — ไม่เก็บน้ำหนัก) | **J-05**, **J-06**, **J-07**, J-09, J-10 |
| 23 | `clinical.soap_notes` | บันทึกเวชระเบียน S-O-A-P และการลงนามรับรอง | **J-05**, **J-06**, **J-07**, J-08, J-09, J-10 |
| 24 | `clinical.diagnoses` | คำวินิจฉัยโรค (`PRELIMINARY`, `DIFFERENTIAL`, `CONFIRMED`, `SYMPTOMATIC`) | **J-07**, **J-08**, J-09, J-10 |
| 25 | `clinical.clinical_amendments` | การแก้ไขเพิ่มเติมเวชระเบียนหลังปิดเคส (Append-only) | **J-04**, J-07 |
| 26 | `clinical.pet_allergies` | ประวัติแพ้ยา/วัคซีน/อาหาร (SSOT — รับคัดแยกจาก `owner.pets.initial_allergy_history`) | **J-05**, **J-07**, J-06, J-09, J-10 |
| 27 | `clinical.pet_chronic_conditions` | โรคประจำตัวและภาวะเรื้อรัง (SSOT — รับคัดแยกจาก `owner.pets.initial_medical_history`) | **J-05**, **J-07**, J-08, J-09 |
| 28 | `clinical.pet_medical_alerts` | แบนเนอร์คำเตือนความเสี่ยงสูง (`ANESTHESIA_RISK`, `INFECTIOUS_RISK` ฯลฯ) | **J-07**, **J-09**, **J-10**, J-12 |
| 29 | `clinical.vaccination_plans` | แผนวัคซีน/ถ่ายพยาธิ/ป้องกันปรสิตล่วงหน้า (Recall Engine) | **J-05**, **J-06**, J-12 |
| 30 | `clinical.vaccination_records` | ประวัติการฉีดวัคซีนจริง (`IN_CLINIC`, `EXTERNAL_CLINIC`, `OWNER_REPORTED`) | **J-05**, **J-06** |
| 31 | `clinical.prescriptions` | ใบสั่งยา (`RX-...`) ที่ส่งต่อไปห้องยา Domain 04 | **J-07**, J-08, J-09, J-10 |
| 32 | `clinical.prescription_items` | รายการยา วิธีใช้ ขนาด และจำนวนที่สั่งในใบสั่งยา | **J-07**, J-08, J-09, J-10 |
| 33 | `clinical.diagnostic_catalogs` | ทะเบียนรายการตรวจแล็บและภาพวินิจฉัย (`IN_HOUSE` / `OUTSOURCED`) | **J-01**, **J-08**, J-09 |
| 34 | `clinical.diagnostic_orders` | คำสั่งตรวจแล็บ/X-ray/Ultrasound (`LAB-...`) | **J-08**, J-09, J-10 |
| 35 | `clinical.diagnostic_results` | ผลตรวจค่าตัวเลข/คำอ่าน พร้อมธง `abnormal_flag` | **J-08**, J-09, J-10 |
| 36 | `clinical.diagnostic_attachments` | ไฟล์แนบ PDF ผลแล็บ และภาพ X-ray/Ultrasound | **J-08**, J-09 |
| 37 | `clinical.treatment_consents` | ใบยินยอมผ่าตัด/วางยาสลบ/หัตถการเสี่ยง (`TCN-...`) | **J-09**, **J-10** |
| 38 | `clinical.surgery_records` | บันทึกการผ่าตัด/ทันตกรรม/ยาสลบ และผลพักฟื้นระหว่างวัน (`SUR-...`) | **J-09**, J-10 |
| 39 | `clinical.anesthesia_monitoring_logs` | บันทึกสัญญาณชีพ `PRE_OP` / `INTRA_OP` / `RECOVERY` | **J-09** |
| 40 | `clinical.follow_ups` | คำสั่งติดตามผล (`RECHECK`, `SUTURE_REMOVAL`, `LAB_RECHECK`, `VACCINE_NEXT`, `PHONE_CHECK`) | **J-05**, **J-06**, J-07, J-08, J-09, J-12 |
| 41 | `clinical.medical_documents` | ใบรับรองสุขภาพ/วัคซีน, ใบส่งตัว, สรุปคำแนะนำกลับบ้าน (`MED-...`) | **J-05**, **J-09**, **J-10**, J-06, J-07 |

### Domain 04: `pharmacy` Schema (11 ตาราง)
| # | ชื่อตาราง | หน้าที่หลัก | Journeys ที่ครอบคลุม |
| :---: | :--- | :--- | :--- |
| 42 | `pharmacy.suppliers` | ทะเบียนผู้จำหน่ายยา วัคซีน เวชภัณฑ์ และอาหารสัตว์ | **J-01**, **J-02** |
| 43 | `pharmacy.products` | ทะเบียนสินค้า ยา วัคซีน OTC, แปลงหน่วยซื้อ→จ่าย, จุดสั่งซื้อ | **J-01**, **J-02**, J-05, J-07, J-09, J-11 |
| 44 | `pharmacy.product_lots` | ยอดคงเหลือแยกล็อตและวันหมดอายุตามหลัก FEFO | **J-02**, J-05, J-06, J-07, J-09, J-10, J-11 |
| 45 | `pharmacy.purchase_orders` | ใบสั่งซื้อสินค้า (`PO-...`) และสถานะการอนุมัติ | **J-02** |
| 46 | `pharmacy.purchase_order_items` | รายการสินค้าในใบสั่งซื้อ (หน่วยซื้อ + อัตราแปลงหน่วย) | **J-02** |
| 47 | `pharmacy.goods_receipts` | ใบตรวจรับสินค้าเข้าคลัง (`GR-...`) + อุณหภูมิ Cold-chain | **J-02** |
| 48 | `pharmacy.goods_receipt_items` | รายละเอียดล็อต/วันหมดอายุ/จำนวนแปลงหน่วยฐานที่รับเข้า | **J-02** |
| 49 | `pharmacy.dispensings` | ใบจ่ายยา (`PRESCRIPTION`), เบิกคลินิก (`IN_CLINIC_USE`), ขายปลีก (`OTC_SALE`) | **J-05**, **J-06**, **J-07**, **J-09**, **J-11**, J-02, J-10 |
| 50 | `pharmacy.dispensing_items` | รายการยา/สินค้าที่ตัดจ่ายจริงรายล็อต + ธง `is_billable` + คำสั่งพิมพ์ฉลากยา | **J-05**, **J-06**, **J-07**, **J-09**, **J-11**, J-02, J-10 |
| 51 | `pharmacy.stock_movements` | สมุดบัญชีความเคลื่อนไหวสต็อกแบบ Append-only (Immutable Ledger) | **J-02**, J-04, J-05, J-06, J-07, J-09, J-10, J-11 |
| 52 | `pharmacy.stock_adjustments` | คำขอปรับยอดตรวจนับและตัดจำหน่ายหมดอายุ/ชำรุด (`ADJ-...`) | **J-02**, J-04 |

### Domain 05: `billing` Schema (8 ตาราง)
| # | ชื่อตาราง | หน้าที่หลัก | Journeys ที่ครอบคลุม |
| :---: | :--- | :--- | :--- |
| 53 | `billing.cost_estimates` | ใบประเมินค่ารักษา/ผ่าตัดเบื้องต้น (`EST-...`) | **J-09**, J-08, J-10 |
| 54 | `billing.cost_estimate_items` | รายการบริการและยาประมาณการช่วงราคาต่ำสุด-สูงสุด | **J-09**, J-08, J-10 |
| 55 | `billing.invoices` | ใบแจ้งหนี้/บิลรวมรายการ (`INV-...`) ส่วนลดและ VAT | **J-05**, **J-06**, **J-07**, **J-08**, **J-09**, **J-10**, **J-11**, J-04, J-12 |
| 56 | `billing.invoice_items` | รายการย่อยในบิลพร้อม Snapshot ชื่อ ราคา และภาษี | **J-05**, **J-06**, **J-07**, **J-08**, **J-09**, **J-10**, **J-11** |
| 57 | `billing.payments` | การรับชำระเต็มจำนวน (รองรับ Split Payment เงินสด/QR/โอน/บัตร) | **J-05**, **J-06**, **J-07**, **J-08**, **J-09**, **J-10**, **J-11**, J-04, J-12 |
| 58 | `billing.receipts` | ใบเสร็จรับเงิน / ใบกำกับภาษีอย่างย่อ / ใบกำกับภาษีเต็มรูป | **J-05**, **J-06**, **J-07**, **J-11**, **J-12**, J-04, J-09, J-10 |
| 59 | `billing.refunds` | คำขอคืนเงินและอนุมัติคืนเงินสำหรับบิลที่ชำระแล้ว (`RFD-...`) | **J-04** |
| 60 | `billing.daily_cash_closings` | กระทบยอดและปิดยอดเงินประจำวัน (`CLS-...`) | **J-04** |

### Domain 06: `staff` Schema (4 ตาราง)
| # | ชื่อตาราง | หน้าที่หลัก | Journeys ที่ครอบคลุม |
| :---: | :--- | :--- | :--- |
| 61 | `staff.employees` | ทะเบียนพนักงานและบทบาทตายตัว 3 + 1 บทบาท | **J-01**, **J-03**, J-04 *(Audit ทุก Journey)* |
| 62 | `staff.vet_licenses` | ใบอนุญาตประกอบวิชาชีพการสัตวแพทย์และวันหมดอายุ | **J-01**, J-05, J-09, J-10 |
| 63 | `staff.work_schedules` | ตารางเวรปฏิบัติงานประจำสัปดาห์และเฉพาะวัน | **J-01**, **J-03**, J-06 |
| 64 | `staff.staff_leaves` | คำขอลาและการอนุมัติวันลา (กันนัดซ้อนอัตโนมัติ) | **J-03**, J-06 |

> **ผลการตรวจสอบความครอบคลุม:** ครบ **64 / 64 ตาราง (100%)** ทุกตารางมี Journey หลักเป็นเจ้าของอย่างชัดเจน

---

## 6. มาตรฐานโครงสร้างเอกสาร Journey Blueprint (`journeys/J01` – `J12`)

เอกสารแต่ละ Journey แบ่งออกเป็น **2 เลเยอร์ชัดเจน (6 ส่วน)** เพื่อลด Cognitive Load ของผู้อ่าน — **ครึ่งแรก (ส่วนที่ 1–5) ใช้ภาษาธุรกิจและการทำงานหน้างานจริงล้วน** (อ่านง่าย ไม่ปนศัพท์เทคนิค/ชื่อตารางฐานข้อมูล/รหัส ENUM) และ **ครึ่งหลัง (ส่วนที่ 6) แยกภาคผนวกเทคนิคสำหรับนักพัฒนาออกมาชัดเจน**:

- **เลเยอร์ที่ 1: มุมมองผู้ใช้งานและธุรกิจ (Human-Readable — ภาษาไทยล้วน ไม่มีศัพท์ Schema)**
  1. **สถานการณ์จำลองและเป้าหมายความสำเร็จ (Scenario & Context):** เรื่องเล่าหน้างานจริง, เงื่อนไขตั้งต้น, จุดเริ่ม และผลลัพธ์เมื่อจบเคส
  2. **แผนภาพลำดับเหตุการณ์ตั้งแต่ต้นจนจบ (End-to-End Flow Diagram — Mermaid `flowchart`):** เล่าลำดับเวลาหน้างานจริงด้วยภาษาง่าย ๆ แยกช่วงจับสัตว์ตรวจจริงกับช่วงบันทึกข้อมูลชัดเจน (แสดงผลได้ทุกแพลตฟอร์ม)
  3. **ลำดับขั้นตอนการทำงานจริง (Step-by-Step User Journey):** ลำดับขั้นใน Mode 1 (Solo-Vet + เจ้าของ/สัตว์เลี้ยง) ระบุ *การกระทำหน้างาน → สิ่งที่ทำบนหน้าจอ → ข้อมูลที่กรอกและตัวช่วยอัตโนมัติ*
  4. **แนวคิด UX และกรณีพิเศษ (UX Highlights & Edge Cases):** หลักการลดภาระงานหน้างานจริง + ทางแยกนอกเหนือจาก Happy Path ในภาษาเข้าใจง่าย
  5. **การแบ่งหน้าที่เมื่อขยายเป็นทีมครบ 4 บทบาท (Multi-Role Handoff — Mode 2):** ตารางแบ่งหน้าที่ จุดส่งไม้ต่อ และจุดติดสิทธิ์ขออนุมัติ
- **เลเยอร์ที่ 2: ภาคผนวกเทคนิคสำหรับทีมพัฒนา (Technical & Schema Appendix — แยกไว้ท้ายเอกสาร)**
  6. **Technical & Schema Appendix:** ตารางจับคู่รายขั้นตอน (`1.1` – `4.x`) และ Edge Cases (`E-01`+) → *Route, ชื่อตาราง DB, คอลัมน์, ค่า ENUM, Atomic Transactions* + *UX Rule IDs & Complete States Matrix* + *UI / API Gap & Roadmap Notes*

### แกน UX Principles & Rule IDs ที่ใช้กำกับทุก Journey

| กลุ่มปัญหาหน้างานคลินิก | UX Laws หลัก | Rule IDs อ้างอิง | แนวทางปฏิบัติในระบบคลินิก |
| :--- | :--- | :--- | :--- |
| **ลดภาระการกรอกและการสลับหน้า** | `Working Memory`, `Tesler's Law`, `Flow` | `FORM-13`, `FORM-17`, `USAB-09` | Pre-fill ค่าตั้งต้นอัตโนมัติ (เช่น ล็อต FEFO, วันครบกำหนดเข็มถัดไป, รหัสไปรษณีย์), ซ่อนช่องเสริมที่ไม่ค่อยใช้ไว้ใต้ Disclosure, มี Quick Preset Chips |
| **เลือกตัวเลือกไวท่ามกลางความเร่งรีบ** | `Hick's Law`, `Pareto Principle`, `Fitts's Law` | `USAB-07`, `USAB-14`, `USAB-15` | ตัวเลือก 2–5 ค่า (ช่องทางจ่ายเงิน, ความเร่งด่วนคิว, ช่องทางจอง) แสดงเป็น Radio Card / ปุ่มเลือกตรง ไม่ซ่อนใน Dropdown; ห้ามซ้อน Modal หลายชั้น; ฟอร์มยาวอยู่บนหน้าเฉพาะ |
| **ป้องกันความผิดพลาดทางคลินิกและการเงิน** | `Von Restorff Effect`, `Postel's Law` | `FORM-15`, `FORM-16`, `LANG-01`, `MISC-11` | ป้ายเตือนแพ้ยา/นิสัยดุ/ผลแล็บวิกฤตต้องโดดเด่นพร้อมข้อความและไอคอน (ไม่พึ่งสีอย่างเดียว), ปุ่มยืนยันระบุผลลัพธ์ชัด (เช่น *"ยืนยันรับชำระ 500.00 บาท"*), งานเสี่ยงต่ำใช้ Undo และงานย้อนกลับไม่ได้ (ปิดเคส/ยกเลิกบิล/สถานะเสียชีวิต) ใช้ Confirmation Dialog |
| **ความชัดเจนของสถานะระบบ** | `Doherty Threshold`, `Peak-End Rule` | `MISC-13`, `MISC-15` | โหลดนานเกิน `400ms` ต้องแสดง Skeleton/Status ชัด, Empty State ทุกหน้าบอกสาเหตุและมีปุ่ม CTA ไปต่อทันที (เช่น *"ยังไม่มีประวัติวัคซีน — บันทึกวัคซีนเข็มแรก"*) |

---

## 7. ข้อยุติทางสถาปัตยกรรมและรายการเฝ้าระวังข้ามโดเมน (Resolved Decisions & Watchlist)

### 7.1 ประเด็นที่ตกผลึกและปรับเอกสาร `BusinessDomain` / `Database` ให้ตรงกันแล้ว (Resolved)

1. **Two-Stage Intake + Clinical Promotion สำหรับประวัติแพ้ยาและโรคประจำตัว (อัปเดตแล้วใน D01 & D03):**
   - **ขยักที่ 1 (D01 — `owner.pets`):** คงคอลัมน์ `initial_allergy_history` และ `initial_medical_history` ไว้เป็น **Write-Once Intake Note** เก็บคำบอกเล่าเจ้าของเฉพาะตอนลงทะเบียนสัตว์ใหม่ (ห้ามแก้ในหน้า Edit Pet) เพื่อให้ D01 ทำงานอิสระและไม่เกิดแถวข้อความยาวปนกันใน D03
   - **ขยักที่ 2 (D03 — SSOT):** เมื่อเข้าห้องตรวจครั้งแรก ระบบแสดงกล่องเตือนคำบอกเล่าแรกรับแยกต่างหาก ให้สัตวแพทย์กดคัดแยกและยืนยันเป็นรายการย่อยลง `clinical.pet_allergies` / `clinical.pet_chronic_conditions` พร้อมอัปเดตสถานะประเมินใน `clinical.encounters` (`allergy_assessment_status` / `condition_assessment_status`) และ **ห้าม** นำคำวินิจฉัยล่าสุดกลับไปเขียนรวมใน `owner.pets`
2. **กลไก `pharmacy.dispensing_items.is_billable` ป้องกันการคิดเงินซ้ำ (`IN_CLINIC_USE` ↔ D05 — อัปเดตแล้วใน D03, D04 & D05):**
   - เพิ่มคอลัมน์ `is_billable (BOOLEAN NOT NULL DEFAULT TRUE)` บน `pharmacy.dispensing_items` พร้อม Smart Defaults อัตโนมัติ:

   | สถานการณ์จริง | Domain 03 (Clinical) | Domain 04 (`dispensing_items`) | Domain 05 (`invoice_items`) |
   | :--- | :--- | :--- | :--- |
   | **ฉีดวัคซีนในคลินิก** *(J-05, J-06)* | `vaccination_records` (`service_catalog_id` 150 บ.) | ตัดสต็อก 1 โดส FEFO → **`is_billable = FALSE`** | **`VACCINATION`**: 150.00 บ. *(1 บรรทัด ไม่ซ้ำ)* |
   | **ไซริงค์/เข็ม/วัสดุเหมาบริการ** *(J-05, J-09)* | *(รวมในค่าบริการแล้ว)* | ตัดสต็อก `IN_CLINIC_USE` → **`is_billable = FALSE`** | *(ไม่ขึ้นบิล แต่ตัดสต็อกและเก็บต้นทุนครบ)* |
   | **ยาฉีดรักษาโรค/น้ำเกลือคิดเพิ่ม** *(J-07, J-09)* | ค่าหัตถการ (`CLINICAL_SERVICE`) | ตัดสต็อกตามปริมาณจริง → **`is_billable = TRUE`** | ค่าหัตถการ + **`DISPENSED_MED`** ตามจริง |
   | **ยากลับบ้าน (`PRESCRIPTION`) / ขายปลีก (`OTC_SALE`)** | `prescriptions` *(Rx)* หรือไม่มี *(OTC)* | ตัดสต็อก FEFO → **`is_billable = TRUE`** เสมอ | **`DISPENSED_MED`** / **`OTC_PRODUCT`** ตามจริง |
3. **จังหวะการตรวจและการบันทึกหลังตรวจ (Hands-on / Screen-off → Post-Exam Batch Recording — ข้อตกลง Wave 1):**
   - **ระหว่างตรวจจริง:** สัตวแพทย์กวาดตาดู Safety Header ~5 วินาทีก่อนเข้าห้อง แล้วตรวจร่างกาย/ฉีดวัคซีนจริงแบบ **Screen-off** ไม่พิมพ์คอมคั่นจังหวะ → เมื่อเสร็จให้เจ้าของอุ้มสัตว์ออกมารอหน้าเคาน์เตอร์แล้วค่อยบันทึกสรุปรวดเดียวใน 1 หน้าจอ
   - **ยืดหยุ่น 2 ทาง:** ค่าหลักคือสรุปเคสไว (Safety Gate + Vitals พื้นฐาน + 1-Click SOAP Preset + รายการที่ทำ) แล้วลงนามปิดเคส `CLOSED` + ไปคิดเงินทันที • กรณีคิวแน่นสามารถกด **"ส่งคิดเงินก่อน (`READY_FOR_DISCHARGE`)"** เพื่อเก็บเงินส่งลูกค้ากลับบ้านก่อน แล้วค่อยกลับมาเติม SOAP/ปิดเคสทีหลัง (มีคิวแจ้งเตือนเคสค้างปิดเวชระเบียน)
   - **บันทึกน้ำหนักจากห้องตรวจเข้า SSOT เดียว (`owner.pet_weights`):** ถอด `weight_kg` และกลไก Sync ออกจาก `clinical.vital_signs` — ในหน้าห้องตรวจ Tab 1 แสดงค่าล่าสุดจาก `owner.pet_weights` เป็น Reference และบันทึกค่าชั่งใหม่ตรงเข้า `owner.pet_weights` (หรือแสดงค่าจากตอนลงทะเบียนวันเดียวกันโดยไม่ต้องชั่งซ้ำหากน้ำหนักไม่เปลี่ยน)
4. **กลไกตัดสต็อกวัคซีน/ไซริงค์, นโยบายค่าบริการวัคซีน & ฐานภาษีคลินิกกลาง (ข้อตกลง Wave 1):**
   - **วัคซีน & ไซริงค์:** บันทึกแบบ **Service-First + Auto-FEFO ใน 1 ขั้นตอน** (เลือกบริการวัคซีน → Pre-select ยี่ห้อ/ล็อต FEFO พร้อมสลับเทียบสติกเกอร์ขวดจริงได้ → Atomic บันทึก+ตัดสต็อก `is_billable = FALSE`+สร้างแผน) • ไซริงค์/เข็ม/สำลีคุมสต็อกแบบ **เบิกยกล็อตเมื่อเปิดกล่องเข้าห้องตรวจ (`J-02`)** ไม่คีย์ตัดรายเข็มหน้าเคส
   - **บิลวัคซีน & นโยบาย Flexible VAT Switch (ปรับให้สอดคล้องใน Wave 2):** ค่าวัคซีนคิดเหมาเบ็ดเสร็จต่อเข็ม (ไม่บวกค่าตรวจแพทย์แยกเว้นแต่ตรวจป่วย/ขอตรวจสุขภาพเพิ่ม) • ค่าเริ่มต้นคลินิกจำลองกลางตั้ง **`core.clinic_profile.is_vat_registered = FALSE`** (Non-VAT 0.00, ออก `RECEIPT` ทุกบิล เพื่อไม่เพิ่มภาระบัญชี AP/GL และราคาทุนก่อน VAT ในคลินิกขนาดเล็ก) และรองรับเปิดสวิตช์เป็น **`TRUE` (`7%`)** เมื่อคลินิกจดบริษัทหรือรายได้เกิน 1.8 ล้านบาท/ปี โดยยกเว้นภาษีให้ค่ารักษา/แล็บ/วัคซีน/ค่ายารักษาโรค (`MEDICATION` `is_taxable = FALSE`) และคิด VAT 7% เฉพาะสินค้าปลีก (`RETAIL_OTC` `is_taxable = TRUE`) พร้อมออก `ABB_TAX_INVOICE` / `FULL_TAX_INVOICE` อัตโนมัติ
5. **กลไก Recall กึ่งอัตโนมัติ, Adaptive Clinical Pivot & Post-Close Adverse Reaction (ข้อตกลง Wave 1):**
   - **Recall & Consent Reminder:** Background Job ปรับ `vaccination_plans` เป็น `DUE` (ล่วงหน้า 7 วัน) / `OVERDUE` (พ้น `latest_valid_date`) และยิง `appointment_reminders` ล่วงหน้า 1–2 วันโดยเช็ก `owner_consents (APPOINTMENT)` อัตโนมัติ (ถ้าไม่ยินยอมตั้ง `BLOCKED_NO_CONSENT` ให้พนักงานโทรบันทึก `PHONE` แทน)
   - **Adaptive Pivot ก่อนปิดเคส:** หากมาฉีดวัคซีนแต่ตรวจพบไข้/ป่วย สามารถปรับ `encounter_type` ของเคสเดิมจาก `VACCINATION` → `GENERAL_CONSULTATION` ได้ทันที (ไม่ต้องยกเลิกคิวเปิดใหม่) และคงแผนวัคซีนไว้ไม่ปิด `COMPLETED`
   - **อาการแพ้วัคซีนหลังปิดเคส (`CLOSED`):** รักษา P-06 ห้ามแก้ทับ SOAP/บิลเดิม แต่ให้บันทึก `clinical_amendments` + เพิ่ม `clinical.pet_allergies` (`VACCINE`) + อนุญาตอัปเดตธงเตือน `adverse_reaction_observed = TRUE` / `adverse_reaction_summary` บน `vaccination_records` ต้นเหตุ (เพื่อให้ขึ้นแบนเนอร์เตือนสีแดงบนสมุดวัคซีนทันที) และเปิด Encounter ใหม่หากต้องรักษาอาการแพ้
6. **ความปลอดภัยแพ้ยาแบบไร้แรงเสียดทาน & Dual-Speed Rx/Dispensing Bridge (`J-07` — ข้อตกลง Wave 2):**
   - **Zero-Friction Safety Banners:** แสดงแบนเนอร์เตือน `pet_allergies`, `pet_chronic_conditions` (เช่น โรคไตเรื้อรัง) และ `pet_medical_alerts` เด่นชัดทั้งหน้าสั่งยา (D03) และห้องยา (D04) พร้อมสต็อกคงเหลือจริงโดย **ไม่ Hard Block** หรือบังคับกรอกเหตุผลฝืน • ห้องยาคงการติ๊ก `allergy_checked = TRUE` และห้าม `VET_ASSISTANT` แก้ไข `prescription_items` แทนสัตวแพทย์
   - **Dual-Speed Bridge + Billing Gate:** ยาฉีด/น้ำเกลือ (`IN_CLINIC_USE` หมวด `MEDICATION`) ตัด FEFO ในห้องตรวจด้วย `is_billable = TRUE` • ยากลับบ้าน (`PRESCRIPTION`): Mode 1 (`CLINIC_OWNER`) มีปุ่มทางลัดจัดจ่ายยา FEFO + พิมพ์ฉลากต่อเนื่องเข้า `/pos` ในคลิกเดียว ส่วน Mode 2 ส่งคิว `/dispensing` รองรับ `PARTIALLY_DISPENSED` โดย `/pos` รอยอดจ่ายจริงจากห้องยา (ล็อกไม่ให้ปิดบิลระหว่างยัง `PENDING_DISPENSE`) • รองรับ **Split Payment** คำนวณยอดค้างชำระอัตโนมัติ
7. **Two-Track Lab Lifecycle & Hybrid Dynamic Result Entry (`J-08` — ข้อตกลง Wave 2):**
   - **In-House Hold vs Outsourced Close-Today:** แล็บ/ภาพในคลินิกใช้ `queue_entries = ON_HOLD` + `encounters = WAITING_RESULTS` เพื่อหมุนเวียนห้องตรวจ • ค่าแล็บนอก (`OUTSOURCED`) คิดเงินจบในบิลวันนี้ (Full Payment POS) และปิดเคส `CLOSED` ได้ โดยอนุญาตให้แนบไฟล์/ลงผล/รับรองผล (`REVIEWED`) บน `diagnostic_orders` ที่ค้างส่งต่อภายหลังได้โดยไม่แก้ทับ SOAP เดิม (ตรวจสอบความยินยอมและข้อมูลส่วนบุคคล `APPOINTMENT` ก่อนแจ้งผลดิจิทัล; หากต้องปรับยาเปิด `FOLLOW_UP` Encounter ใหม่)
   - **Hybrid Result Entry + Dynamic Custom Parameters:** มี Preset พารามิเตอร์ตาม `diagnostic_type` พร้อมปุ่ม `"+ เพิ่มพารามิเตอร์เฉพาะเคส"` ให้หมอ/ผู้ช่วยเพิ่มหัวข้อลง `diagnostic_results.parameter_name` (`VARCHAR(150)`) ได้อิสระตามโรคที่สนใจ ควบคู่ไฟล์ PDF และภาพ JPEG/PNG (ภาพ X-ray/Ultrasound ให้สัตวแพทย์เขียน `interpretation_notes` และกด `REVIEWED`)
8. **Unified `/pos` OTC Mode & Walk-in Quick Tax Snapshot (`J-11` — ข้อตกลง Wave 2):**
   - รวมโหมด `OTC_SALE` ไว้บน `/pos` เดียวกับคิดเงินเคสรักษา (สแกนบาร์โค้ด + Prescription Guard ล็อกยาที่ `requires_prescription = TRUE` + **Auto-FEFO Split** เบื้องหลังพร้อมปุ่มสลับล็อตเสริม)
   - รองรับลูกค้า Walk-in ไม่ระบุชื่อ (`owner_id = NULL`), ผูกชื่อลูกค้าเดิม 1 คลิก, และ **Walk-in Quick Tax Snapshot** กรอกชื่อ/13 หลัก/ที่อยู่ลง `billing.receipts` ได้โดยไม่ต้องเปิดประวัติสัตว์/ความยินยอมและข้อมูลส่วนบุคคลใน Domain 01
9. **Guided Day-0 Readiness Checklist & Direct Opening Stock Receipt (`J-01` ↔ `J-02` — ข้อตกลง Wave 3):**
   - `/settings` ใช้ **Guided Readiness Checklist 2 ระดับ** (*ขั้นต่ำเปิดรับเคสได้ทันที* vs *ตั้งค่าเสริม*) พร้อมข้อมูลตั้งต้นภาษาไทย (`11 service_categories`, `species`/`breeds`, ชุดตรวจแล็บ, บริการพื้นฐาน, `default_product_id` ใน `core.service_catalogs.metadata` สำหรับวัคซีน `J-05`/`J-06`) และปุ่มกระโดดไปเมนูใช้งานจริงโดยไม่สร้าง Wizard ล็อกขั้นตอนตายตัว
   - การยกยอดสต็อกตั้งต้นวันแรกไม่แก้ไข `product_lots.qty_on_hand` โดยตรง แต่ส่งต่อจาก `J-01` → `J-02` ผ่าน **Direct GR (`goods_receipts` ที่ `purchase_order_id = NULL`)** โดยเลือกผู้จำหน่ายเดิมหรือผู้จำหน่ายตั้งต้น `"ยอดยกมาตั้งต้นระบบ"` เพื่อให้มีเลข Lot, วันหมดอายุ, ต้นทุนฐาน, และลง `stock_movements (RECEIVE)` ถูกต้องตั้งแต่วันแรก
10. **Dual-Path Purchasing, Cold-Chain Quarantine & Consumables Box Issue (`J-02` — ข้อตกลง Wave 3):**
    - รองรับทั้งวงจร PO 2 ขั้น (`VET_ASSISTANT` ร่าง `PENDING_APPROVAL` → `CLINIC_OWNER` อนุมัติ → `GR` รองรับรับบางส่วน `PARTIALLY_RECEIVED` และแปลงหน่วยซื้อ→จ่าย) + ปุ่มลัด *"สร้างและอนุมัติทันที"* สำหรับ Mode 1 + **Direct GR** รับของเร่งด่วนไม่มี PO
    - สินค้าแช่เย็นที่ `cold_chain_temp_c` หลุดช่วง `2.0–8.0°C` หรือชำรุดสามารถแยกรับเฉพาะล็อตเข้า **`lot_status = 'QUARANTINED'`** เพื่อล็อกห้ามจ่ายใน D03/D04/POS ทันทีจนกว่าจะเคลมหรืออนุมัติ `DAMAGED_WRITE_OFF` • วัสดุสิ้นเปลือง (ไซริงค์/เข็ม/สำลี) ใช้ **Bulk Box Issue** ผ่าน `dispensings (IN_CLINIC_USE)` ที่ตั้ง **`is_billable = FALSE`**
11. **Non-Blocking Leave/Closure + Impacted Appointments Queue (`J-03` — ข้อตกลง Wave 3):**
    - การอนุมัติวันลา (`staff_leaves`), ปรับเวรเฉพาะวัน (`SPECIFIC_DATE` ทับ `RECURRING_WEEKLY`), บล็อกเวลา (`veterinarian_schedule_exceptions`), และปิดคลินิกฉุกเฉิน (`core.clinic_closures`) แสดงจำนวนนัดที่ชนก่อนยืนยันและ **ไม่บล็อกรอเคลียร์นัดเดิม** เพื่อปิดสล็อตห้ามจองใหม่ทันที แล้วผลักนัดที่ชนเข้า **"คิวจัดการนัดที่ได้รับผลกระทบ"** บน `/appointments` (Reassign Vet / Reschedule / Cancel `VET_UNAVAILABLE` หรือ `CLINIC_CLOSURE`) พร้อมตรวจความยินยอมและข้อมูลส่วนบุคคล `APPOINTMENT` (`BLOCKED_NO_CONSENT` → โทรแจ้ง `PHONE`)
12. **Two-Step Blind Closing, Unified Refund, Dual Approvals & Vet Amendments (`J-04` — ข้อตกลง Wave 3):**
    - **ปิดยอดวัน (`CLS-...`):** แสดง Pre-Closing Checklist เตือนงานค้างแบบไม่ล็อกปิดวัน • Mode 2 (`RECEPTIONIST`) กรอกแบบ **Blind Count** ก่อนจึงเปิดเทียบยอดคาดหวังและผลต่าง (ถ้าโดนตีกลับ `NEEDS_REVIEW` ให้ **`UPDATE` บนใบปิดยอด `closing_date` เดิม** ไม่สร้างซ้ำ) • Mode 1 (`CLINIC_OWNER`) เทียบและรับรองจบในขั้นเดียว
    - **คืนเงิน (`RFD-...`) & คืนสต็อก:** รองรับทั้งคืนเต็มจำนวน (`receipt_status = 'CANCELLED'`) และคืนบางส่วน (`invoices.invoice_status = 'REFUNDED'` พร้อม UI แสดงยอดสุทธิคงเหลือ) + ตัวเลือกเชื่อม `stock_adjustments (STOCK_COUNT_ADJUST)` → `ADJUST_IN` คืนล็อตเดิม + นับหักยอดคืนเงินในปิดยอดตามวันที่จ่ายคืนจริง (**`refunded_at`**) ไม่ย้อนแก้ปิดยอดวันเก่า
    - **ธรรมาภิบาลข้ามโดเมน:** อนุมัติได้ทั้งศูนย์รวม **`/approvals`** และในหน้าโมดูลจริง (ซิงค์ SSOT), สัตวแพทย์บันทึก `clinical.clinical_amendments` แบบ Append-only ได้โดยตรงหลัง `CLOSED`, และ `core.audit_logs` (รวม `ACCESS_DENIED`) ดูได้เฉพาะ `CLINIC_OWNER` เท่านั้น
13. **Two-Stage Emergency Quick Intake & Auto-Composed Referral (`J-10` — ข้อตกลง Wave 4 — ปิดปม Watchlist #1):**
    - **Quick Intake 15 วินาที:** สำหรับลูกค้าใหม่ในเคสฉุกเฉิน ใช้โหมดรับ **4 ข้อมูลวิกฤต** (ชื่อเจ้าของ, เบอร์โทร, ชื่อ/ชนิดสัตว์, อาการนำ + ยืนยันความยินยอมและข้อมูลส่วนบุคคลทางวาจา) โดยผ่อนปรน `tax_id`, `date_of_birth`, `gender` และ `owner.owner_addresses` เป็นว่างชั่วคราว (ติดธงเตือนโปรไฟล์ไม่ครบและล็อก `FULL_TAX_INVOICE` จนกว่าจะเติมข้อมูลครบ — ไม่สร้างเลข Dummy ขยะ)
    - **Screen-Off Resuscitation + Auto Referral + Same-Visit POS:** ไม่ขวางด้วยใบประเมินราคา/ใบยินยอมก่อนช่วยชีวิต; เมื่อส่งต่อ รพ.สัตว์ 24 ชม. ระบบดึง Vitals + ยาฉีด/สารน้ำพร้อมเวลาที่ให้ + ผลตรวจเข้าเป็นร่าง `REFERRAL_LETTER` อัตโนมัติพร้อมเลขใบอนุญาตสัตวแพทย์ และคิดเงินจบหน้างานตามหลัก Full Payment POS
14. **Risk-Tiered Surgery Consent, Flexible Monitoring & Strict No-IPD Referral Pivot (`J-09` — ข้อตกลง Wave 4):**
    - **Consent Gate ตามระดับความเสี่ยง:** บังคับมี `treatment_consents` ที่ลงนามแล้ว (เซ็นหน้าจอหรือสแกนอัปโหลด) เฉพาะ `SURGERY` / `DENTAL` หรือ `anesthesia_type IN ('GENERAL', 'SEDATION')` โดยเชื่อมข้อมูลจาก `cost_estimates` (`EST-...`) อัตโนมัติแบบยืดหยุ่น; หากผลเลือด Pre-Op ไม่ผ่าน (`surgery_status = 'CANCELLED'`) คิดเงินเฉพาะค่าตรวจ/แล็บจริงและคืน `SURGERY_BLOCK`
    - **Flexible Monitoring & Same-Day Discharge / `REFERRED`:** รองรับทั้งผู้ช่วยจด `anesthesia_monitoring_logs` สดและหมอคนเดียวบันทึกสรุปหลังถอดถุงมือ; ตัดวัสดุผ่าตัดด้วย `is_billable = FALSE` และยาเสริม/ยากลับบ้านด้วย `is_billable = TRUE`; อัปเดต `NEUTERED` อัตโนมัติเมื่อทำหมัน; หากใกล้ปิดร้านแล้วยังไม่ฟื้นดีให้กดเปลี่ยนเป็น `REFERRED` + ออก `REFERRAL_LETTER` ส่งต่อค้างคืนโดยห้ามปล่อยค้างคืนในคลินิก
15. **VAT-Accurate Juristic Billing, Batch Multi-Invoice POS & Guarded Ownership Transfer / Compassionate Cascade (`J-12` — ข้อตกลง Wave 4):**
    - **นิติบุคคล & Batch Checkout:** คงโครงสร้าง `1 Encounter = 1 Invoice` ใน DB แต่ให้ `/pos` เลือกจ่ายรวบหลายใบแจ้งหนี้ของ `owner_id` เดียวกันในครั้งเดียว; ออก `RECEIPT` ระบุชื่อ/เลข 13 หลัก/ที่อยู่ `BILLING` (หรือ `RESIDENTIAL`) เมื่อ `is_vat_registered = FALSE` และออก `FULL_TAX_INVOICE` อัตโนมัติเมื่อ `is_vat_registered = TRUE`
    - **Ownership Transfer vs `TRANSFERRED` & `LOST`/`DECEASED` Cascade:** แยกคำสั่ง **"โอนเปลี่ยนเจ้าของ (`owner_id`)"** (ทั้ง `RECEPTIONIST` และ `CLINIC_OWNER` ทำได้เมื่อไม่มีเคส/บิลค้าง + คงชื่อเจ้าของเดิมในบิลเก่า) ออกจาก `status = 'TRANSFERRED'`; เมื่อสัตว์เป็น `LOST` ระงับ Recall Reminder อัตโนมัติและแสดงเบอร์เจ้าของคู่ไมโครชิป; เมื่อเป็น `DECEASED` ล็อกโปรไฟล์ + ยกเลิกนัด/เตือนนัด (`appointments`, `appointment_reminders`) + ยกเลิกแผนวัคซีน/ติดตามผล (`vaccination_plans`, `follow_ups`) ข้าม 3 โดเมนในคราวเดียว (แก้กลับได้หากคลิกผิดตัว)

### 7.2 รายการอัปเดตเอกสาร `BusinessDomain` / `Database` / `Schema` ก่อนเริ่มลงมือพัฒนา (Implementation Alignment Backlog)

> ประเด็นออกแบบเชิง UX ทั้ง **12 Journeys (Wave 0–4)** ได้ข้อยุติครบ 100% แล้ว รายการด้านล่างนี้คือจุดปรับจูนสเปกทางเทคนิคที่ต้องนำไปอัปเดตใน `docs/BusinessDomain/`, `docs/Database/` และ `src/shared/schemas/` ตอนเริ่มพัฒนาแต่ละเฟส:

1. **Emergency Quick Intake Optional Fields (ผลจาก `J-10` — ปิด Watchlist #1 เดิม):**
   - อัปเดต `docs/Database/01.owner_and_pet.md` และ `src/shared/schemas/owners.schema.ts`: อนุญาตให้ `tax_id`, `date_of_birth`, `gender` บน `owner.owners` และแถวใน `owner.owner_addresses` เป็นค่าว่างชั่วคราวเฉพาะโหมด `EMERGENCY_QUICK_INTAKE` พร้อมเพิ่ม `is_profile_complete BOOLEAN NOT NULL DEFAULT TRUE` (ล็อก `FULL_TAX_INVOICE` และเตือนให้กรอกครบเมื่อเข้าหน้าแก้ไขโปรไฟล์ปกติ)
2. **การออกสมุดพกสัตว์เลี้ยงกรณีคลินิกต้องการคิดค่าธรรมเนียม (`J-05`):**
   - ตามนโยบาย **P-05** ค่าเริ่มต้นถือว่าสมุดพกเป็น Physical Companion (ไม่บังคับคิดเงิน/ตัดสต็อก) แต่หากคลินิกใดต้องการเก็บค่าสมุดหรือคุมสต็อก สามารถสร้างเป็นรายการใน `core.service_catalogs` (`OTHER_SERVICES`) หรือ `pharmacy.products` (`RETAIL_OTC`) เพิ่มเติมได้ทันทีโดยไม่ต้องแก้โครงสร้างฐานข้อมูล
3. **กติกาเพิ่มเติมสำหรับพัฒนา Wave 2 (`J-08`, `J-11`):**
   - **Post-Close Lab Completion (`J-08`):** ระบุข้อยกเว้นใน D03 ว่า `clinical.diagnostic_orders` ที่สถานะยังไม่ถึง `REVIEWED` (`OUTSOURCED`) สามารถรับผลและกดรับรองผลต่อได้แม้ `Encounter` แม่จะ `CLOSED` แล้ว
   - **Walk-in Quick Tax Snapshot (`J-11`):** ระบุใน D05 (`billing.receipts`) ว่ากรณี Walk-in `OTC_SALE` (`owner_id IS NULL`) สามารถกรอก `customer_name_snapshot` / `customer_tax_id_snapshot` / `customer_address_snapshot` บน `receipts` โดยตรงได้โดยไม่ต้องสร้างแถวใน `owner.owners`
4. **กติกาเพิ่มเติมสำหรับพัฒนา Wave 3 (`J-01`–`J-04`):**
   - **Opening Stock Baseline Supplier (`J-01` ↔ `J-02`):** เนื่องจาก `pharmacy.goods_receipts.supplier_id` เป็น `NOT NULL` ให้ Seed แถวผู้จำหน่ายตั้งต้น (เช่น `"ยอดยกมาตั้งต้นระบบ"`) ใน `pharmacy.suppliers` รองรับการรับ Direct GR (`purchase_order_id = NULL`) กรณีไม่ทราบผู้จำหน่ายของสต็อกเก่า
   - **Vaccine Service-to-Product Default Mapping (`J-01` ↔ `J-05`):** เก็บ `default_product_id` ใน `core.service_catalogs.metadata` (JSONB) ของบริการหมวด `VACCINATION` เพื่อพรีโหลดขวดวัคซีนและล็อต FEFO อัตโนมัติในห้องตรวจ
   - **Daily Cash Closing Unique Date & Cross-Day Refunds (`J-04`):** เมื่อ `closing_status = 'NEEDS_REVIEW'` ต้องอัปเดตแถว `closing_date` เดิม (ห้าม Insert ซ้ำวันที่) และคิดยอดหัก `refunds` เฉพาะรายการที่ `refund_status = 'COMPLETED'` ตามวันที่ `DATE(refunded_at AT TIME ZONE 'Asia/Bangkok')` ส่วนหน้าแสดงผล `billing.invoices` ต้องแยกป้าย *"คืนบางส่วน"* กับ *"คืนเต็มจำนวน"* จากผลรวม `refund_amount` ภายใต้สถานะ `REFUNDED`
5. **กติกาเพิ่มเติมสำหรับพัฒนา Wave 4 (`J-09`, `J-10`, `J-12`):**
   - **Risk-Tiered Consent Gate (`J-09`):** บังคับ `treatment_consents (is_granted = TRUE)` ระดับ API เฉพาะ `procedure_category IN ('SURGERY', 'DENTAL')` หรือ `anesthesia_type IN ('GENERAL', 'SEDATION')` และเตือน `surgery_status IN ('IN_PROGRESS', 'IN_RECOVERY')` ใน Pre-Closing Checklist (`No IPD`)
   - **Ownership Transfer & `DECEASED` Cascade (`J-12`):** เพิ่ม Use Case เปลี่ยน `owner.pets.owner_id` (ห้ามเมื่อมีคิว/เคส/บิลค้าง, ลง `core.audit_logs`, ไม่แก้บิลเก่า) และทำ Atomic Cascade ยกเลิกนัด/เตือนนัด/แผนวัคซีน/ติดตามผลเมื่อตั้ง `status = 'DECEASED'`

---

## 8. แผนลำดับการเจาะลึกเอกสารและ Roadmap การพัฒนา (4 Waves)

| Wave | ชุด Journeys | เป้าหมายเชิงกลยุทธ์ |
| :---: | :--- | :--- |
| **Wave 0** *(เสร็จสมบูรณ์)* | `00-master-journey-map.md` + `01-personas-and-roles.md` | วางกรอบ 12 Journeys, นโยบายข้ามโดเมน, ตัวละครกลาง และ Coverage Matrix 64 ตารางให้ลงตัว 100% |
| **Wave 1** *(เสร็จสมบูรณ์)* | **[`J-05`](./journeys/J05-first-visit-walkin-vaccination.md)** (Walk-in & ฉีดวัคซีนครั้งแรก) + **[`J-06`](./journeys/J06-recall-appointment-booster-visit.md)** (Recall, นัดหมาย & เข็มกระตุ้น 1 เดือนถัดมา) | เจาะเคสคุณชาตรี & ม็อคค่าครบวงจร ตั้งแต่รับลูกค้าใหม่จนถึงการกลับมาตามนัด เป็นต้นแบบความลึกสำหรับทุกเคสที่เหลือ |
| **Wave 2** *(เสร็จสมบูรณ์)* | **[`J-07`](./journeys/J07-general-opd-prescription-dispensing.md)** (OPD ป่วย/แพ้ยา/จ่ายยา Rx) + **[`J-08`](./journeys/J08-diagnostic-lab-imaging.md)** (Lab & Imaging) + **[`J-11`](./journeys/J11-counter-otc-retail-sale.md)** (ขาย OTC หน้าร้าน) | ปิดงานรายได้หลักประจำวันของคลินิก (OPD + แล็บ + ห้องยา + POS) |
| **Wave 3** *(เสร็จสมบูรณ์)* | **[`J-01`](./journeys/J01-clinic-day0-setup.md)** (Day-0 Setup) + **[`J-02`](./journeys/J02-purchasing-receiving-inventory.md)** (จัดซื้อ/รับของ/สต็อก) + **[`J-03`](./journeys/J03-schedule-leave-clinic-disruption.md)** (เวร/ลา/ปิดคลินิก) + **[`J-04`](./journeys/J04-daily-closing-refund-audit.md)** (ปิดยอด/คืนเงิน/Audit) | ปิดงานหลังบ้าน การควบคุมต้นทุน สต็อก เงินสด และธรรมาภิบาลเจ้าของคลินิก |
| **Wave 4** *(เสร็จสมบูรณ์)* | **[`J-09`](./journeys/J09-surgery-dental-day-recovery.md)** (ผ่าตัด/ทันตกรรม/พักฟื้นวันเดียว) + **[`J-10`](./journeys/J10-emergency-walkin-referral.md)** (ฉุกเฉิน/ส่งต่อ) + **[`J-12`](./journeys/J12-special-owner-pet-lifecycle.md)** (นิติบุคคล/1:N/สัตว์ดุ/เสียชีวิต) | ปิดเคสความเสี่ยงสูงและ Edge Cases เฉพาะทางทั้งหมด — **ครบทั้ง 12 / 12 Journeys และ 64 / 64 ตาราง 100%** |
