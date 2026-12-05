# 05 — แผนการ Reuse การสร้าง Owner/Pet ข้าม Feature และการปรับปรุง Queue

> ออกแบบตามหลัก `GLOB-06` (Narrow Scope), `GLOB-07` (Reuse Existing Abstractions), `GLOB-09` (Boundary Escalation), `ARCH-10`–`ARCH-13`, `USAB-15` (ห้ามซ้อน Modal หลายชั้น) และ `mindful-feature-engineer` (Minimal Safe Change)

---

## 1. เหตุผลเชิงสถาปัตยกรรม: เหตุใดจึงไม่ย้าย Provider ไป `shared/` หรือ `AppEntryPoint`

จากการตรวจสอบโค้ดจริงใน Repository:
1. **`src/client/core/screens/app-entry-point.tsx`** (`AppEntryPoint`) ครอบทั้งกลุ่ม Route สาธารณะ (`_public`, เช่น `/sign-in`) และกลุ่ม Route ภายใน (`_private`) รวมถึงกฎ `ARCH-10` ที่ห้ามนำ Feature Domain Form ไปไว้ใน `core/`
2. **`src/client/shared/`** (`ARCH-13`) สำหรับ Shared UI Primitives, Wrappers และ Hooks ที่ไม่ผูกกับ Domain เฉพาะ การย้าย `OwnerFormProvider` หรือ `PetFormProvider` (ซึ่งผูกกับ `caches/owners`, Zod schemas, และ Domain models ของ `owners`/`pets`) เข้ามาใน `shared/` หรือ `core/` จะทำให้เกิด Reverse Dependency (`core`/`shared` → `features`)
3. **สิ่งที่โค้ดมีอยู่แล้ว:**
   - `features/owners` มี `OwnerFormProvider` + `OwnerFormDialog` (`owner-form-dialog.tsx` ที่ Fallback ไป `OwnerFormSheet` บนมือถือโดยอัตโนมัติ) และ `useOwnerForm` รองรับ `localOpen` เมื่ออยู่บน Route อื่นที่ไม่ใช่ `/owners` รวมถึงรับ `onCreated?: (owner: OwnerDetailsResponse) => void` อยู่แล้ว
   - `features/pets` ใช้วิธีนี้สำเร็จแล้วใน `PetOwnerCreateModal` (`src/client/features/pets/components/form/pet-owner-create-modal.tsx`)

**ข้อสรุป:** คง `OwnerFormProvider` + `OwnerFormDialog` ไว้ใน `src/client/features/owners/` และคง `PetFormProvider` + `PetFormDialog` ไว้ใน `src/client/features/pets/` เป็น **Single Source of Truth ด้าน UI และ Validation** แล้วนำมา Compose ใช้ผ่าน Component Wrapper ใน `appointments` และ `queue` แทนการเขียนฟอร์มใหม่

---

## 2. แผนขยาย `src/client/features/pets/` (รองรับ Cross-Feature Reuse)

ปัจจุบัน `features/pets` มีเพียง `PetFormSheet` และ `usePetForm` มีเพียง `onPetUpdated` (สำหรับโหมดแก้ไข) จึงต้องขยายแบบ Backward-Compatible เพื่อให้ `Pets` เดิมทำงานเหมือนเดิม 100% และให้ `Appointments` / `Queue` เรียกใช้สร้างสัตว์เลี้ยงใหม่ได้:

| ไฟล์ใน `src/client/features/pets/` | การเปลี่ยนแปลงที่วางแผน | ผลกระทบต่อ `/pets` เดิม |
| :--- | :--- | :--- |
| `hooks/use-pet-form.ts` | 1. เพิ่ม `PetCreatedPayload` และ callback `onPetCreated?: (payload: PetCreatedPayload) => void` ใน `UsePetFormOptions`<br>2. ขยาย `openCreate(options?: { initialOwnerSummary?: SelectedOwnerSummary; initialOwnerDetail?: PetOwnerSnapshot })` เพื่อ Pre-fill เจ้าของใน Step 1 (และคง `hydratedKeyRef.current = "create"` ไว้ไม่ให้ `useEffect` ล้างค่าเจ้าของที่ส่งเข้ามา)<br>3. เรียก `options?.onPetCreated?.(...)` หลังบันทึกโหมดสร้างใหม่สำเร็จ | ไม่มีผลกระทบ (Optionals ทั้งหมด) |
| `contexts/pet-form.context.tsx` | เพิ่ม `onPetCreated` ใน `PetFormProviderProps` และส่งต่อให้ `usePetForm` | ไม่มีผลกระทบ |
| `components/form/pet-form-dialog.tsx` *(ใหม่)* | สร้าง Component Dialog คู่ขนานตามรูปแบบ `OwnerFormDialog`: ใช้ `useIsMobile()` (มือถือคืน `<PetFormSheet />`, Desktop แสดง `<Dialog>` `max-w-2xl!` พร้อม `PetStepIndicator`, `PetStepIdentityPhysical` / `PetStepCaution`, `PetFormActions`) | `/pets` ยังคงใช้ `PetFormSheet` ตามเดิม |

> **ข้อควรระวัง (Bug Guard จากการอ่าน `use-pet-form.ts` L273–278):** ใน `useEffect` ของ `usePetForm` มีเงื่อนไข `if (!isEdit && hydratedKeyRef.current !== "create")` ที่จะรีเซ็ต `selectedOwnerSummary` เป็น `null` ดังนั้นเมื่อ `openCreate({ initialOwnerSummary, ... })` ทำงานบน Route อื่น ต้องตั้ง `hydratedKeyRef.current = "create"` และตั้งค่า `selectedOwnerSummary` / `selectedOwnerDetail` / `setFieldValue("ownerId", ...)` ให้สอดคล้องกัน

---

## 3. แนวทาง Compose ใน `/appointments` และการคุม Modal Stacking (`USAB-15`)

### 3.1 การทำงานร่วมกันระหว่าง `AppointmentBookingSheet`, `OwnerFormDialog` และ `PetFormDialog`

```mermaid
sequenceDiagram
    participant U as เจ้าหน้าที่
    participant BS as AppointmentBookingSheet
    participant OC as AppointmentsOverlaysContext
    participant OD as OwnerFormDialog (features/owners)
    participant PD as PetFormDialog (features/pets)

    U->>BS: กด "+ เจ้าของใหม่"
    BS->>OC: requestCreateOwnerFromBooking()
    Note over OC: เก็บ Draft ของ BookingSheet ไว้ใน Context
    OC->>BS: ปิด BookingSheet ชั่วคราว (Active Overlay = "CREATE_OWNER")
    OC->>OD: เรียก ownerForm.openCreate()
    U->>OD: กรอกครบและบันทึก (หรือยกเลิก)
    OD-->>OC: onCreated(newOwner) / onOpenChange(false)
    OC->>BS: เปิด BookingSheet กลับมา พร้อมตั้ง ownerId = newOwner.ownerId
    Note over BS: แสดงปุ่มลัด "+ เพิ่มสัตว์เลี้ยงให้เจ้าของนี้"
    U->>BS: กด "+ เพิ่มสัตว์เลี้ยงใหม่"
    BS->>OC: requestCreatePetFromBooking(selectedOwner)
    OC->>BS: ปิด BookingSheet ชั่วคราว (Active Overlay = "CREATE_PET")
    OC->>PD: เรียก petForm.openCreate({ initialOwnerSummary, initialOwnerDetail })
    U->>PD: กรอกครบและบันทึก (หรือยกเลิก)
    PD-->>OC: onPetCreated(newPet) / onOpenChange(false)
    OC->>BS: เปิด BookingSheet กลับมา พร้อม Pre-select ทั้ง Owner และ Pet
```

### 3.2 เหตุผลด้าน UX และกติกา
- **USAB-15 (Never Stack Nested Modals):** ณ เวลาใดเวลาหนึ่งจะมี Active Overlay (`Sheet` หรือ `Dialog`) เพียง **1 ชั้นเท่านั้น** ลดปัญหา Focus Trap ชนกันและปุ่ม `Escape` ปิดซ้อนผิดตัว
- **Working Memory:** Draft ทั้งหมดของนัดหมาย (วัน/เวลา, สัตวแพทย์, บริการที่เลือกไว้, ช่องทาง, อาการ) ยังคงอยู่ใน Context เมื่อเปิด `BookingSheet` กลับมา ไม่หายไปแม้สลับไปสร้างเจ้าของและสัตว์เลี้ยงใหม่

---

## 4. แผนปรับปรุง `Queue` (`WalkInClientModal`) ให้ใช้มาตรฐานเดียวกัน

ปัจจุบัน `src/client/features/queue/components/sheets/walk-in-client-modal.tsx` แยกสร้างฟอร์มลงทะเบียนเจ้าของและสัตว์เลี้ยงไว้ต่างหาก (`WalkInOwnerRegisterFields`, `WalkInPetRegisterFields`) พร้อมโหมด **ทางลัดฉุกเฉินวิกฤต (Emergency Fast-Track 4 ช่อง)**

### 4.1 หลักการแยก Scope ระหว่าง "ลงทะเบียนมาตรฐาน" กับ "ทางลัดฉุกเฉิน"
1. **โหมดลงทะเบียนปกติ (New Owner & Pet / New Pet for Existing Owner):**
   - ย้ายมาใช้ **`OwnerFormDialog` (`features/owners`)** และ **`PetFormDialog` (`features/pets`)** ร่วมกับ `Appointments` 100%
   - เมื่อ `onCreated` (เจ้าของ) หรือ `onPetCreated` (สัตว์) ทำงาน ให้ Sync ข้อมูลกลับเข้า `QueueBoardContext` (`addRegisteredOwner` / `addRegisteredPet`) และตั้งค่า `selectedPetId` ใน `WalkInSheet` โดยใช้กลไก Single-Active-Overlay (`USAB-15`) เช่นเดียวกัน
2. **โหมดทางลัดฉุกเฉินวิกฤต (4 ช่องสำคัญ):**
   - **คงไว้เฉพาะใน Queue** เพราะเป็นการรับเข้าภาวะวิกฤตที่จงใจข้ามที่อยู่และ PDPA ชั่วคราว (`EMERGENCY_MINIMAL`) เพื่อส่งเข้าห้องตรวจช่วยชีวิตทันที ซึ่งไม่สามารถใช้ Validation เต็มของ `OwnerFormDialog` (ที่บังคับที่อยู่และ `PRIVACY_POLICY` consent) ได้
   - ปรับ `WalkInClientModal` ให้โฟกัสเฉพาะ **Emergency Fast-Track Modal** ที่กระชับและตรงหน้าที่ (หรือคงปุ่มสลับเข้า Emergency Fast-Track ไว้ใน Combobox/Alert ของ `WalkInPetSection`)
3. **Cleanup Plan (ป้องกัน Dead Code ตาม `mindful-feature-engineer` Section 13):**
   - เมื่อโอนโหมดปกติของ `Queue` ไปใช้ `OwnerFormDialog` + `PetFormDialog` เรียบร้อยและทดสอบผ่านแล้ว จึงค่อยถอด `walk-in-owner-register-fields.tsx` และส่วนซ้ำซ้อนใน `walk-in-pet-register-fields.tsx` / `walk-in-client-modal.tsx` เฉพาะส่วนที่ถูกแทนที่ทั้งหมด

---

## 5. จุดเชื่อมต่อระหว่าง Routes (`/pets/$petId`, `/queue`, `/appointments`)

| ต้นทาง | ปลายทาง | กลไกการเชื่อม (TanStack Router) |
| :--- | :--- | :--- |
| **`/pets/$petId`** (`PetVaccinePlansCard` / `usePetVaccineBookContext`) | `/appointments` | `onBookVaccineAppointment(plan)` → `navigate({ to: "/appointments", search: { openCreate: true, petId, vaccinePlanId: plan.id, date: plan.plannedDueDate } })`<br>`onViewLinkedAppointment(appointmentId)` → `navigate({ to: "/appointments", search: { appointmentId } })` |
| **`/appointments`** (`AppointmentDetailSheet` หลัง Check-in) | `/queue` | แสดงเลขคิว `Q-NNN` และปุ่มลัด `<AppButtonLink to="/queue">` พร้อมส่งต่อบริบทไปยังคิววันนี้ |
| **`/queue`** (`TodayAppointmentsSheet` / `QueueDetailAppointmentSection`) | `/appointments` | เพิ่มลิงก์เปิดดู/เลื่อนนัดเต็มรูปแบบที่ `/appointments?appointmentId=...&date=...` |
