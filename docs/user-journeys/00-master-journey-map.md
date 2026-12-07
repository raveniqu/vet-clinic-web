# 00 — Master User Journey Map & Domain Coverage Blueprint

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
| **P-06** | **Domain Boundaries & Safety Guardrails** | - **จุดชั่งน้ำหนัก & Vitals:** อยู่ที่ Domain 03 (`clinical.vital_signs` ซิงค์กลับ `owner.pet_weights`) ไม่ทำ Triage ใน Domain 02<br>- **Two-Stage Intake + Clinical Promotion (แยก 2 ขยัก):** ขยักที่ 1 เก็บคำบอกเล่าแรกรับจากเจ้าของแบบ Write-Once บน `owner.pets` (`initial_allergy_history` / `initial_medical_history` — ห้ามแก้ตอน Edit) → ขยักที่ 2 สัตวแพทย์เห็นกล่องเตือนในห้องตรวจครั้งแรกแล้วกดคัดแยก/ยืนยันเป็นรายการย่อยลง `clinical.pet_allergies` & `clinical.pet_chronic_conditions` (SSOT — ห้ามเขียนคำวินิจฉัยกลับไปทับ `owner.pets`); หากยังไม่ประเมินคงสถานะ `UNASSESSED` เสมอ ห้ามสมมติว่า `NO_KNOWN_ALLERGIES`<br>- **PDPA Guard:** `PRIVACY_POLICY` บังคับยอมรับก่อนเปิดประวัติ; `APPOINTMENT` สมัครใจและคุมการส่งแจ้งเตือนอัตโนมัติ (หากไม่ยินยอมให้ตั้ง `BLOCKED_NO_CONSENT` และห้ามส่งดิจิทัลอัตโนมัติ)<br>- **Clinical Immutability:** ปิดเคสแล้ว (`CLOSED`) ห้ามแก้ทับ ต้องบันทึกผ่าน `clinical_amendments`; บิลที่จ่ายแล้ว (`PAID`) ห้ามแก้ทับ ต้องคืนเงินผ่าน `billing.refunds` ที่เจ้าของคลินิกอนุมัติ |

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
        J06["J-06: Recall, นัดหมาย & เข็มกระตุ้น<br/>แผน DUE -> แจ้งเตือน PDPA -> Check-in -> ฉีดซ้ำ"]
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
| **J-01** | **Clinic Day-0 Setup & Master Data** | `00`, `03`, `04`, `06` | `CLINIC_OWNER` *(กำหนดค่าระบบทั้งหมด)* | รอจัดทำ (Wave 3) | ยังไม่เริ่ม (`core`/`staff`/`pharmacy` settings) |
| **J-02** | **Purchasing, Receiving & Stock Control** | `04`, `00` | `CLINIC_OWNER` *(Mode 2: `VET_ASSISTANT` ร่าง PO/รับของ GR/นับสต็อก → `CLINIC_OWNER` อนุมัติ)* | รอจัดทำ (Wave 3) | ยังไม่เริ่ม (`pharmacy`) |
| **J-03** | **Schedule, Leave & Clinic Disruption** | `00`, `02`, `06` | `CLINIC_OWNER` *(Mode 2: พนักงานยื่นลา → `CLINIC_OWNER` อนุมัติ → `RECEPTIONIST` ย้าย/เลื่อนนัด)* | รอจัดทำ (Wave 3) | บางส่วน (`appointments` schedule exceptions มีสเปกแล้ว; `staff`/`closures` ยังไม่เริ่ม) |
| **J-04** | **Daily Cash Closing, Refund & Audit** | `00`, `03`, `05`, `06` | `CLINIC_OWNER` *(Mode 2: `RECEPTIONIST` ส่งยอด/ขอคืนเงิน → `CLINIC_OWNER` รับรอง/อนุมัติ)* | รอจัดทำ (Wave 3) | ยังไม่เริ่ม (`billing` / `audit`) |

### กลุ่ม B: งานบริการหน้างานหลัก — OPD และเวชศาสตร์ป้องกัน (Core Clinical & Preventive)

| รหัส | ชื่อ Journey | โดเมนที่เกี่ยวข้อง | ตัวละครหลัก (Mode 1 → Mode 2) | สถานะเอกสาร | ความพร้อม UI ปัจจุบัน |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **J-05** | **First-Time Walk-in & Vaccination / Preventive Care** | `01`, `02`, `03`, `04`, `05` | น.สพ. สมศักดิ์ (`CLINIC_OWNER`) + คุณชาตรี & ม็อคค่า *(Mode 2: `RECEPTIONIST` → `VET_ASSISTANT` → `VETERINARIAN` → `RECEPTIONIST`)* | เป้าหมายถัดไป (**Wave 1**) | ครึ่งแรกพร้อม (`owners`, `pets`, `queue`) • ครึ่งหลังรอพัฒนา (`clinical`, `pharmacy`, `billing`) |
| **J-06** | **Recall, Appointment Lifecycle & Booster Visit** | `01`, `02`, `03`, `04`, `05` | น.สพ. สมศักดิ์ (`CLINIC_OWNER`) + คุณชาตรี & ม็อคค่า *(Mode 2: `RECEPTIONIST` Recall/Check-in → `VET_ASSISTANT` → `VETERINARIAN` → `RECEPTIONIST`)* | เป้าหมายถัดไป (**Wave 1**) | ครึ่งแรกพร้อม (`appointments`, `queue`, `pets`) • ครึ่งหลังรอพัฒนา (`clinical`, `pharmacy`, `billing`) |
| **J-07** | **General Illness OPD, Prescription & Dispensing** | `01`, `02`, `03`, `04`, `05` | น.สพ. สมศักดิ์ (`CLINIC_OWNER`) + คุณเมย์ & ถุงเงิน *(Mode 2: ครบ 4 บทบาท รวมห้องยา `VET_ASSISTANT`)* | รอจัดทำ (Wave 2) | มีเฉพาะ Intake/Queue • ส่วน `clinical` + `pharmacy` + `billing` รอพัฒนา |
| **J-08** | **Diagnostic Lab & Imaging Workflow** | `02`, `03`, `05` | น.สพ. สมศักดิ์ (`CLINIC_OWNER`) + คุณเมย์ & ถุงเงิน *(Mode 2: `VETERINARIAN` สั่ง/รับรองผล ↔ `VET_ASSISTANT` เก็บตัวอย่าง/ลงผล/แนบไฟล์)* | รอจัดทำ (Wave 2) | ยังไม่เริ่ม (`clinical` lab/imaging + `billing`) |

### กลุ่ม C: เคสซับซ้อน ความเสี่ยงสูง และเคสพิเศษ (Complex, High-Risk & Edge Cases)

| รหัส | ชื่อ Journey | โดเมนที่เกี่ยวข้อง | ตัวละครหลัก (Mode 1 → Mode 2) | สถานะเอกสาร | ความพร้อม UI ปัจจุบัน |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **J-09** | **Surgery, Dental & Same-Day Recovery (No IPD)** | `02`, `03`, `04`, `05` | น.สพ. สมศักดิ์ (`CLINIC_OWNER`) + คุณต้น & บราวนี่ *(Mode 2: `RECEPTIONIST` ใบประเมินราคา → `VETERINARIAN` + `VET_ASSISTANT` ผ่าตัด/พักฟื้น)* | รอจัดทำ (Wave 4) | ยังไม่เริ่ม (`cost_estimates`, `surgery`, `monitoring`) |
| **J-10** | **Emergency Walk-in & External Referral** | `01`, `02`, `03`, `04`, `05` | น.สพ. สมศักดิ์ (`CLINIC_OWNER`) + คุณเอก & เฉาก๊วย *(Mode 2: `RECEPTIONIST` ตั้งธง `EMERGENCY` → ทีมแพทย์ช่วยชีวิตทันที)* | รอจัดทำ (Wave 4) | มีเฉพาะธงคิว `EMERGENCY` ใน `queue` • ส่วนฉุกเฉิน/ส่งต่อรอพัฒนา |
| **J-11** | **Counter OTC Retail Sale (No Encounter)** | `01`, `04`, `05` | น.สพ. สมศักดิ์ (`CLINIC_OWNER`) + ลูกค้า Walk-in / คุณชาตรี *(Mode 2: `RECEPTIONIST` ขายจบหน้าเคาน์เตอร์)* | รอจัดทำ (Wave 2) | ยังไม่เริ่ม (`pharmacy` OTC + `billing` POS) |
| **J-12** | **Special Owner/Pet Lifecycle & Edge Cases** | `00`, `01`, `02`, `03`, `05` | น.สพ. สมศักดิ์ (`CLINIC_OWNER`) + มูลนิธิบ้านหมาจร (`JURISTIC`) / คุณแป้ง *(Mode 2: `RECEPTIONIST` + `CLINIC_OWNER`)* | รอจัดทำ (Wave 4) | ส่วนใหญ่มีแล้วใน `owners`/`pets` • ขาดการเชื่อมล็อกข้ามโดเมน (`billing` `FULL_TAX_INVOICE`, ยกเลิก `vaccination_plans`) |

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

### Domain 01: `owner` Schema (8 ตาราง)
| # | ชื่อตาราง | หน้าที่หลัก | Journeys ที่ครอบคลุม |
| :---: | :--- | :--- | :--- |
| 8 | `owner.owners` | ข้อมูลหลักเจ้าของสัตว์ (`INDIVIDUAL` / `JURISTIC`, Soft Delete) | **J-05**, **J-12**, J-06, J-07, J-09, J-10, J-11 |
| 9 | `owner.owner_addresses` | ที่อยู่ปัจจุบัน (`RESIDENTIAL`) และที่อยู่ออกใบกำกับภาษี (`BILLING`) | **J-05**, **J-12**, J-07, J-11 |
| 10 | `owner.owner_consents` | ประวัติความยินยอม PDPA (`PRIVACY_POLICY`, `APPOINTMENT`) Append-only | **J-05**, **J-06**, J-12 |
| 11 | `owner.species` | ทะเบียนชนิดสัตว์ (`CANINE`, `FELINE`, `EXOTIC`) | **J-01**, **J-05**, J-12 |
| 12 | `owner.breeds` | ทะเบียนสายพันธุ์สัตว์ (รองรับเพิ่มกำหนดเอง) | **J-01**, **J-05**, J-12 |
| 13 | `owner.pets` | ข้อมูลหลักสัตว์เลี้ยง, นิสัยจับบังคับ, ไมโครชิป, สถานะสัตว์ | **J-05**, **J-12**, J-06, J-07, J-08, J-09, J-10 |
| 14 | `owner.pet_weights` | ประวัติน้ำหนักอนุกรมเวลา (เริ่มต้น + ซิงค์จาก Vitals) | **J-05**, **J-06**, J-07, J-09 |
| 15 | `owner.pet_documents` | เอกสารประจำตัวสัตว์ (ใบเพ็ดดีกรี, ใบไมโครชิป, ใบส่งต่อภายนอก) | **J-05**, **J-12** |

### Domain 02: `appointment` Schema (5 ตาราง)
| # | ชื่อตาราง | หน้าที่หลัก | Journeys ที่ครอบคลุม |
| :---: | :--- | :--- | :--- |
| 16 | `appointment.appointments` | นัดหมายล่วงหน้า, ยืนยัน, เลื่อนนัด, ยกเลิก, No-Show | **J-06**, **J-03**, J-05, J-09, J-12 |
| 17 | `appointment.appointment_services` | รายการบริการที่จองพร้อม Snapshot ชื่อและระยะเวลา | **J-06**, J-05, J-09 |
| 18 | `appointment.veterinarian_schedule_exceptions` | ช่วงบล็อกเวลาหมอ (`SURGERY_BLOCK`, `BREAK`, `EXTRA_OPEN_SLOT`) | **J-03**, **J-09**, J-06 |
| 19 | `appointment.queue_entries` | คิวรายวันรวม (`APPOINTMENT` + `WALK_IN`) พร้อมธงความเร่งด่วน | **J-05**, **J-06**, **J-07**, **J-08**, **J-10**, J-09 |
| 20 | `appointment.appointment_reminders` | ประวัติการแจ้งเตือนนัดหมายพร้อมตรวจ PDPA Consent | **J-06**, **J-03**, J-12 |

### Domain 03: `clinical` Schema (21 ตาราง)
| # | ชื่อตาราง | หน้าที่หลัก | Journeys ที่ครอบคลุม |
| :---: | :--- | :--- | :--- |
| 21 | `clinical.encounters` | เคสตรวจรักษาแต่ละครั้งและสถานะประเมินความปลอดภัยแรกรับ | **J-05**, **J-06**, **J-07**, **J-08**, **J-09**, **J-10** |
| 22 | `clinical.vital_signs` | ค่าน้ำหนัก สัญญาณชีพ (Temp/HR/RR/MM/CRT/BCS/Pain) | **J-05**, **J-06**, **J-07**, J-09, J-10 |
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
| 40 | `clinical.follow_ups` | คำสั่งติดตามผล (`RECHECK`, `SUTURE_REMOVAL`, `LAB_RECHECK`, `VACCINE_NEXT`, `PHONE_CHECK`) | **J-05**, **J-06**, J-07, J-08, J-09 |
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
| 49 | `pharmacy.dispensings` | ใบจ่ายยา (`PRESCRIPTION`), เบิกคลินิก (`IN_CLINIC_USE`), ขายปลีก (`OTC_SALE`) | **J-05**, **J-06**, **J-07**, **J-09**, **J-11**, J-10 |
| 50 | `pharmacy.dispensing_items` | รายการยา/สินค้าที่ตัดจ่ายจริงรายล็อต + ธง `is_billable` + คำสั่งพิมพ์ฉลากยา | **J-05**, **J-06**, **J-07**, **J-09**, **J-11**, J-10 |
| 51 | `pharmacy.stock_movements` | สมุดบัญชีความเคลื่อนไหวสต็อกแบบ Append-only (Immutable Ledger) | **J-02**, J-05, J-06, J-07, J-09, J-10, J-11 |
| 52 | `pharmacy.stock_adjustments` | คำขอปรับยอดตรวจนับและตัดจำหน่ายหมดอายุ/ชำรุด (`ADJ-...`) | **J-02** |

### Domain 05: `billing` Schema (8 ตาราง)
| # | ชื่อตาราง | หน้าที่หลัก | Journeys ที่ครอบคลุม |
| :---: | :--- | :--- | :--- |
| 53 | `billing.cost_estimates` | ใบประเมินค่ารักษา/ผ่าตัดเบื้องต้น (`EST-...`) | **J-09**, J-08, J-10 |
| 54 | `billing.cost_estimate_items` | รายการบริการและยาประมาณการช่วงราคาต่ำสุด-สูงสุด | **J-09**, J-08, J-10 |
| 55 | `billing.invoices` | ใบแจ้งหนี้/บิลรวมรายการ (`INV-...`) ส่วนลดและ VAT | **J-05**, **J-06**, **J-07**, **J-08**, **J-09**, **J-10**, **J-11**, J-04, J-12 |
| 56 | `billing.invoice_items` | รายการย่อยในบิลพร้อม Snapshot ชื่อ ราคา และภาษี | **J-05**, **J-06**, **J-07**, **J-08**, **J-09**, **J-10**, **J-11** |
| 57 | `billing.payments` | การรับชำระเต็มจำนวน (รองรับ Split Payment เงินสด/QR/โอน/บัตร) | **J-05**, **J-06**, **J-07**, **J-08**, **J-09**, **J-10**, **J-11**, J-04 |
| 58 | `billing.receipts` | ใบเสร็จรับเงิน / ใบกำกับภาษีอย่างย่อ / ใบกำกับภาษีเต็มรูป | **J-05**, **J-06**, **J-07**, **J-11**, **J-12**, J-09, J-10 |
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

เอกสารแต่ละ Journey จะใช้โครงสร้างมาตรฐาน **7 ส่วน** เพื่อให้ทีม Product, UX และ Engineering นำไปต่อยอดออกแบบ Wireframe และพัฒนาโค้ดได้ทันที:

1. **Scenario & Entry Context:** เรื่องเล่าสถานการณ์จริง, Preconditions (เงื่อนไขก่อนเริ่ม), Trigger (จุดเริ่ม), และ Definition of Done (ผลลัพธ์เมื่อจบเคส)
2. **End-to-End Flow Diagram (Mermaid):** แผนภาพเชื่อมโยงการกระทำหน้างานจริง (Physical) ↔ หน้าจอระบบ (UI) ↔ การไหลข้ามโดเมน (Domains)
3. **Step-by-Step UX & System Blueprint:** ลำดับขั้นละเอียดใน Mode 1 (Solo-Owner + เจ้าของ/สัตว์เลี้ยง) ระบุครบ: *การกระทำหน้างาน → หน้าจอ/เส้นทาง → ข้อมูลที่กรอก/Smart Defaults → ตาราง DB & การเปลี่ยนสถานะ ENUM*
4. **UX Strategy, Cognitive Laws & Complete States:** จุดเสียดทาน (Friction Points), การประยุกต์ใช้ UX Laws + Verified Rule IDs และสถานะครบทุกมิติ (*Empty / Loading >400ms / Validation Error / Undo & Recovery*)
5. **Edge Cases, Alternative Branches & Business Rules:** ทางแยกสำคัญที่ไม่ใช่ Happy Path (เช่น สต็อกไม่พอ, ล็อตหมดอายุ, แพ้ยา, ปฏิเสธ PDPA, ลืมพกสมุด, จ่ายไม่ครบ/Split Payment)
6. **Multi-Role Handoff & Approval Matrix (Mode 2):** ตารางแบ่งหน้าที่เมื่อคลินิกมีทีมครบ 4 บทบาท พร้อมจุดส่งไม้ต่อและจุดติดสิทธิ์ที่ต้องขออนุมัติ
7. **UI / API Gap & Roadmap Notes:** สิ่งที่มีอยู่แล้วในโค้ดเบส vs สิ่งที่ต้องออกแบบ/พัฒนาเพิ่ม พร้อมข้อควรระวังเชิง Schema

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

### 7.2 ประเด็นที่ยังเปิดไว้สำหรับออกแบบใน Roadmap (Open Watchlist)

1. **Emergency Quick Intake vs `owner.owners` Mandatory Fields (กระทบ `J-10`):**
   - ปัจจุบัน `owner.owners` บังคับ `tax_id` (13 หลัก), `date_of_birth`, `gender`, `phone_no` และ `owner.owner_addresses` บังคับที่อยู่เต็ม (`NOT NULL`) ทุกช่อง ขณะที่ `clinical.encounters` ยอมให้ `queue_entry_id = NULL` เพื่อข้ามคิวฉุกเฉินได้ แต่ยังบังคับ `owner_id` และ `pet_id`
   - **ข้อเสนอ Roadmap:** ใน `J-10` ควรออกแบบรูปแบบ **Quick Emergency Intake** (รับแค่ชื่อเจ้าของ + เบอร์โทร + ชื่อ/ชนิดสัตว์ เพื่อให้เปิดเคสช่วยชีวิตได้ภายใน 15 วินาที แล้วติดป้าย `"ข้อมูลเจ้าของยังไม่ครบ"` เพื่อกลับมาเติมเลขบัตรและที่อยู่หลังสัตว์พ้นขีดอันตราย)
2. **การออกสมุดพกสัตว์เลี้ยงกรณีคลินิกต้องการคิดค่าธรรมเนียม (กระทบ `J-05`):**
   - ตามนโยบาย **P-05** ค่าเริ่มต้นถือว่าสมุดพกเป็น Physical Companion (ไม่บังคับคิดเงิน/ตัดสต็อก) แต่หากคลินิกใดต้องการเก็บค่าสมุดหรือคุมสต็อก สามารถสร้างเป็นรายการใน `core.service_catalogs` (`OTHER_SERVICES`) หรือ `pharmacy.products` (`RETAIL_OTC`) เพิ่มเติมได้ทันทีโดยไม่ต้องแก้โครงสร้างฐานข้อมูล

---

## 8. แผนลำดับการเจาะลึกเอกสารและ Roadmap การพัฒนา (4 Waves)

| Wave | ชุด Journeys | เป้าหมายเชิงกลยุทธ์ |
| :---: | :--- | :--- |
| **Wave 0** *(ปัจจุบัน)* | `00-master-journey-map.md` + `01-personas-and-roles.md` | วางกรอบ 12 Journeys, นโยบายข้ามโดเมน, ตัวละครกลาง และ Coverage Matrix 64 ตารางให้ลงตัว 100% |
| **Wave 1** *(ถัดไป)* | **`J-05`** (Walk-in & ฉีดวัคซีนครั้งแรก) + **`J-06`** (Recall, นัดหมาย & เข็มกระตุ้น 1 เดือนถัดมา) | เจาะเคสคุณชาตรี & ม็อคค่าครบวงจร ตั้งแต่รับลูกค้าใหม่จนถึงการกลับมาตามนัด เป็นต้นแบบความลึกสำหรับทุกเคสที่เหลือ |
| **Wave 2** | **`J-07`** (OPD ป่วย/แพ้ยา/จ่ายยา Rx) + **`J-08`** (Lab & Imaging) + **`J-11`** (ขาย OTC หน้าร้าน) | ปิดงานรายได้หลักประจำวันของคลินิก (OPD + แล็บ + ห้องยา + POS) |
| **Wave 3** | **`J-01`** (Day-0 Setup) + **`J-02`** (จัดซื้อ/รับของ/สต็อก) + **`J-03`** (เวร/ลา/ปิดคลินิก) + **`J-04`** (ปิดยอด/คืนเงิน/Audit) | ปิดงานหลังบ้าน การควบคุมต้นทุน สต็อก เงินสด และธรรมาภิบาลเจ้าของคลินิก |
| **Wave 4** | **`J-09`** (ผ่าตัด/ทันตกรรม/พักฟื้นวันเดียว) + **`J-10`** (ฉุกเฉิน/ส่งต่อ) + **`J-12`** (นิติบุคคล/1:N/สัตว์ดุ/เสียชีวิต) | ปิดเคสความเสี่ยงสูงและ Edge Cases เฉพาะทางทั้งหมด |
