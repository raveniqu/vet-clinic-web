# 02 — สถาปัตยกรรม UX/UI และโครงสร้างหน้าจอ (`/appointments`)

> ออกแบบภายใต้ลำดับความสำคัญ **User Design → Existing Repository Design → shadcn rules (`base-maia` / Base UI)** (`CLI-13`) และลำดับการตัดสินใจ **Accessibility & Semantics → Usability & Data Integrity → Design System Consistency → Visual Polish** (`ux-architect/rules/global.md`)

---

## 1. Mental Model & กฎ UX ที่ใช้กำกับโครงสร้าง

| องค์ประกอบ | UX Law & Rule ID | เหตุผลเชิงออกแบบ |
| :--- | :--- | :--- |
| **มุมมอง Default แบบ iPadOS/macOS Calendar** | `Jakob's Law`, `Mental Model` | เจ้าหน้าที่และสัตวแพทย์คุ้นเคยกับ Apple Calendar (Mini Month + Multi-Select Calendars ด้านซ้าย + Day/Week/Month Time-grid ด้านขวา) จึงสแกนเวลาว่างและคิวนัดซ้อนได้ทันทีโดยไม่ต้องเรียนรู้ใหม่ |
| **Persistent Sidebar (`256px`) + Full-Width Grid** | `LAY-02`, `USAB-13`, `VIS-05` | บน Desktop แสดง Mini Calendar และรายการสัตวแพทย์ถาวรด้านซ้าย (`w-64 shrink-0`) โดยพื้นที่หลัก `min-w-0 flex-1` ขยายเต็มความกว้างเหมือน `/queue` และวาง KPI ย่อไว้ใน Sidebar/Header เพื่อไม่กินความสูงแนวตั้งของ Time-grid (`VIS-05`) |
| **Search Toolbar เฉพาะแท็บ "รายการ"** | `Occam's Razor`, `Hick's Law`, `USAB-02`, `USAB-05` | ปฏิทินต้องการพื้นที่แนวตั้งและความต่อเนื่องของเวลา (การซ่อนรายการตามคำค้นบนกริดทำให้เข้าใจเวลาว่างผิดพลาด) จึงแยก Search/Filter Toolbar ที่หนักแน่นไปไว้ในแท็บ "รายการ" โดยตรง |
| **Color Coding ตามประเภทบริการ + Status Badge** | `Miller's Law`, `Selective Attention`, `ICON-07`, `CLI-17` | สีหลักของ Event Block แยกตามประเภทงาน (`appointment_type`) เพื่อให้ทีมแพทย์เห็นภาระงานหนัก/เบา (เช่น ผ่าตัด vs วัคซีน) พร้อม Badge + ข้อความสถานะใบนัด/การยืนยันเพื่อไม่พึ่งสีอย่างเดียว (`ICON-07`) |
| **8px Grid & `text-sm` Base + Leading ภาษาไทย** | `CLI-20`, `CLI-21`, `TYPO-06`, `TYPO-12` | ใช้ `gap-2` (8px), `gap-4` (16px), `gap-6` (24px), `gap-8` (32px) เท่านั้น, ปลอด `space-*`, ตัวอักษรฐาน `text-sm` + `leading-relaxed` ป้องกันสระ/วรรณยุกต์ไทยชนกัน และใช้ `tabular-nums` สำหรับเวลา/ตัวเลข |
| **Zero-Border Violation & Base UI Composition** | `CLI-14`, `CLI-15`, `VIS-06`, `shadcn/rules` | ห้ามใส่ `border-*` หรือ `ring-*` เองใน Feature UI; ใช้ `<Card>`/`<AppCard>`, `<Item variant="outline">`, `<Separator />`, `<Button variant="outline">`, `<Badge>` และพื้นผิวคอนทราสต์แทน |

---

## 2. โครงสร้างภาพรวมหน้าจอ (Desktop Wireframe)

```text
+---------------------------------------------------------------------------------------------------+
| AppHeader (Sticky Global Header)                                                                  |
+---------------------------------------------------------------------------------------------------+
| AppDashboardRoot (max-w-full min-w-0 gap-6 p-4 lg:p-6)                                            |
|                                                                                                   |
| [H1] ตารางนัดหมาย   [Badge: อ. 2 ธ.ค. 2569]                    [คิวติดตามนัดซ้ำ (4)] [บล็อกเวลา] [+ สร้างนัดหมาย] |
| จัดการนัดหมาย ตรวจสอบตารางเวรสัตวแพทย์ ยืนยันนัด PDPA และส่งต่อเช็คอินเข้าคิว                              |
|                                                                                                   |
| TabsList: [ (CalendarIcon) ปฏิทิน  |  (ListIcon) รายการ ]          (Compact Status / Vet Count)    |
|                                                                                                   |
| ======================== TAB 1: ปฏิทิน (Default) ========================                          |
| +-------------------------+ +-------------------------------------------------------------------+ |
| | Persistent Sidebar 256px| | Calendar Main Panel (min-w-0 flex-1)                              | |
| | (AppCard)               | | +---------------------------------------------------------------+ | |
| |                         | | | [<] [วันนี้] [>]  วันอังคารที่ 2 ธันวาคม 2569   [วัน | สัปดาห์ | เดือน] | | |
| | [AppCalendar Mini]      | | +---------------------------------------------------------------+ | |
| |  ธันวาคม 2569           | | | เวลา  | น.สพ. สมศักดิ์  | สพ.ญ. ปภาดา    | น.สพ. กฤติน | ยังไม่ระบุหมอ | | |
| |  อา จ อ พ พฤ ศ ส        | | |-------+---------------+---------------+------------+-------------| | |
| |  • มีนัด  ✕ คลินิกปิด     | | | 09:00 | [Card: วัคซีน] | [Block: ผ่าตัด] | [เวรเข้า]  |             | | |
| |                         | | | 10:00 |               |  (09:00-11:00)| [Card: เต่า] | [Card: นัด]  | | |
| | [สรุปวันนี้แบบย่อ]        | | | 10:35 | ---● Current Time Red Indicator ----------------------------| | |
| |  ทั้งหมด 8 · รอยืนยัน 3   | | | 11:00 | [Card: ตรวจ]  | [Slot ว่าง]    |            |             | | |
| |                         | | | 12:00 | [พักเที่ยง]    | [พักเที่ยง]     | [นอกเวร]   |             | | |
| | [สัตวแพทย์ที่แสดง]       | | |  ...  |               |               |            |             | | |
| |  [✓] น.สพ. สมศักดิ์     | | | 20:00 |               |               |            |             | | |
| |  [✓] สพ.ญ. ปภาดา       | | +---------------------------------------------------------------+ | |
| |  [✓] น.สพ. กฤติน       | |                                                                   | |
| |  [✓] ยังไม่ระบุสัตวแพทย์  | |                                                                   | |
| |                         | |                                                                   | |
| | [ตัวกรองชั้นข้อมูล & สี]    | |                                                                   | |
| |  [Switch] บล็อกเวลา/เวร  | |                                                                   | |
| |  [Switch] แสดงยกเลิก/เลื่อน| |                                                                   | |
| |  Legend ประเภทบริการ     | |                                                                   | |
| +-------------------------+ +-------------------------------------------------------------------+ |
+---------------------------------------------------------------------------------------------------+
```

---

## 3. รายละเอียดแต่ละส่วนประกอบของมุมมอง "ปฏิทิน"

### 3.1 Calendar Persistent Sidebar (`256px` Desktop / Drawer Sheet on `< lg`)
1. **Mini Calendar (`AppCalendar`):**
   - ใช้ [app-calendar.tsx](file:///d:/ravenique/vet-clinic-web/src/client/shared/components/app-calendar.tsx) ที่รองรับ Locale ไทยและปี พ.ศ.
   - Modifier Indicators: แสดงจุดเล็กใต้ตัวเลขวันที่เมื่อวันนั้นมีนัดหมาย Active และแสดงสัญลักษณ์ muted สำหรับวันปิดทำการ (`core.clinic_closures`)
   - คลิกวันที่ -> อัปเดต `selectedDate` และเลื่อนเดือนตามอัตโนมัติ (ในโหมด `สัปดาห์` ไฮไลต์ทั้งสัปดาห์, ในโหมด `เดือน` ซิงค์วันที่ที่เลือกกับ Split Agenda)
2. **สรุปตัวเลขประจำวันแบบกะทัดรัด (Compact Day Metrics):**
   - ใช้ `Item` / `Badge` แสดงข้อมูลสั้น 2–3 ตัวเลข เช่น `นัดวันนี้ 8`, `รอยืนยัน 3`, `มาถึง/ตรวจ 2` (คลิกเพื่อดู หรือเปิด Tab รายการกรองเฉพาะรอยืนยัน) — **ไม่ขยายเป็นการ์ด KPI สูง 110px ด้านบน**
3. **ตัวกรองสัตวแพทย์ (Multi-Select Checkboxes):**
   - รายการสัตวแพทย์ทั้งหมดที่ `ACTIVE` + รายการ `ยังไม่ระบุสัตวแพทย์` พร้อม Checkbox (ใช้ `Checkbox` + `Field` `orientation="horizontal"` ตาม `shadcn/rules/forms.md`) และปุ่มเลือกทั้งหมด/เฉพาะฉัน (กรณีล็อกอินเป็นสัตวแพทย์)
   - ใช้ควบคุมทั้งคอลัมน์ใน **Day View** และตัวกรอง Event ใน **Week / Month View**
4. **สวิตช์ชั้นข้อมูล (Calendar Layer Toggles):**
   - `Switch` (`Field orientation="horizontal"`): **แสดงตารางเวรและบล็อกเวลาสัตวแพทย์** (ค่าเริ่มต้น: `true`)
   - `Switch`: **แสดงรายการที่ยกเลิก / เลื่อน / ไม่มา** (ค่าเริ่มต้น: `false` เพื่อลด Visual Noise ตาม `Hick's Law`)
5. **คำอธิบายสีประเภทการนัดหมาย (Compact Legend):**
   - แสดงแถบสีเล็ก + ไอคอน + ชื่อ 9 ประเภทบริการ (จัดเรียง 2 คอลัมน์แบบกระชับหรือ Collapsible ตามพื้นที่)

### 3.2 Calendar Top Navigation Bar
- วางอยู่ในส่วนหัวของ Calendar Main `<AppCardHeader>` เพื่อประหยัดพื้นที่:
  - ปุ่มกลุ่มนำทาง: ปุ่มย้อนกลับ `<` (`aria-label` แปรผันตามโหมด เช่น `วันก่อนหน้า` / `สัปดาห์ก่อนหน้า` / `เดือนก่อนหน้า`), ปุ่ม `วันนี้` (`variant="outline"` `size="sm"`), ปุ่มถัดไป `>`
  - วันที่/ช่วงเวลาที่กำลังดู (`<h2>` + `<time>` ตาม `TYPO-07` & `MISC-01`)
  - บนหน้าจอ `< lg`: ปุ่ม `ตัวกรองปฏิทิน` (เปิด `Sheet` ด้านซ้ายที่มี Mini Calendar + Vet Checkboxes)
  - ด้านขวา: **`ToggleGroup` (Base UI `value={[calendarMode]}`)** หรือ `AppTabsList` สำหรับ **`[ วัน | สัปดาห์ | เดือน ]`**

### 3.3 Day View — Multi-Vet Columns (ค่าเริ่มต้น)
- **แกนเวลา (Time Gutter):**
  - แสดงเวลาทุก 1 ชม. (`08:00` – `21:00` หรือครอบคลุมช่วงเปิดทำการจริงของคลินิก + buffer 1 ชม., ใช้ `tabular-nums`, `text-xs`/`text-sm`)
  - ความละเอียดกริด: แบ่งช่องย่อย **30 นาที** สำหรับเส้นนำสายตา (`<Separator />` แบบ subtle opacity) และ Snap ตอน Drag & Drop ที่ **15 นาที** (`SLOT_HEIGHT` เช่น `15 นาที = 24px` -> `1 ชม. = 96px` บนความสูง Grid รวม `~1,152px` มีพื้นที่หายใจให้การ์ด 30 นาทีสูง `48px` แสดง 2 บรรทัดชัดเจนไม่ตัดคำ!)
- **คอลัมน์สัตวแพทย์ (Columns):**
  - แสดงตาม Checkbox ที่เลือกใน Sidebar: `[Vet 1]`, `[Vet 2]`, `[Vet 3]`, `[ยังไม่ระบุสัตวแพทย์]`
  - ใช้ Horizontal Scroll (`overflow-x-auto [scrollbar-width:thin]`) แบบเดียวกับ [QueueKanbanBoard](file:///d:/ravenique/vet-clinic-web/src/client/features/queue/components/kanban/queue-kanban-board.tsx) โดยกำหนดความกว้างขั้นต่ำ `minmax(14rem, 1fr)` เพื่อไม่ให้การ์ดบีบจนอ่านชื่อสัตว์ไทยไม่ออก
  - หัวคอลัมน์ (`Sticky Top`): ชื่อสัตวแพทย์ + Badge จำนวนนัดวันนี้ + สถานะเข้าเวรวันนี้ (`เข้าเวร 09:00–18:00` หรือ `ลางาน` / `นอกเวร`)
- **Overlay บนคอลัมน์:**
  - **นอกเวลาทำการ / คลินิกปิด / นอกเวร / วันลาอนุมัติ:** พื้นหลัง `bg-muted/50` + ข้อความระบุสาเหตุ (เช่น `คลินิกปิดทำการ: วันพ่อแห่งชาติ`, `ลาพักร้อน`, `นอกเวลาเวร`)
  - **บล็อกเวลาสัตวแพทย์ (`veterinarian_schedule_exceptions`):**
    - `SURGERY_BLOCK` / `EMERGENCY_BUFFER` / `BREAK` / `NO_BOOKING_SLOT`: การ์ดพื้นผิว `bg-secondary/80` (ห้ามใส่ `border-*`, ใช้ `<Card>` หรือ `Button` ปรับสีพื้นผิว) + ไอคอน + ชื่อประเภท + เหตุผล (คลิกเพื่อดู/แก้ไข/ยกเลิกบล็อกได้)
    - `EXTRA_OPEN_SLOT`: พื้นหลังสว่าง `bg-primary/5` + ป้าย `เปิดรับนัดเสริม`
  - **ช่องว่างที่จองได้:** Hover แล้วขึ้นปุ่ม ghost `+ จองเวลานี้ (10:30 น.)` เพื่อสื่อ Interaction (`USAB-03`)
  - **เส้นเวลาปัจจุบัน (Current Time Line):** แสดงเฉพาะเมื่อวันที่ที่เลือกตรงกับ `today` (`Asia/Bangkok`) — จุดกลม `bg-destructive` + เส้น `h-0.5 bg-destructive` + ป้ายเวลา `tabular-nums`
- **iOS Event Block (การ์ดนัดหมายบนกริด):**
  - โครงสร้างภายในปุ่ม `<button>` (หรือ `<Card>` ที่โฟกัสด้วยคีย์บอร์ดได้, ห้ามใช้ `<div>` เปล่าเป็นปุ่มตาม `ux-architect/rules/global.md`!):
    - แถบสีแนวตั้งซ้าย (`w-1 shrink-0 rounded-full`) ตามสีของ `appointment_type`
    - พื้นหลังการ์ด: โทนโปร่งแสงตาม `appointment_type` (เช่น `bg-primary/10`, `bg-info/10`, `bg-destructive/10`) + `rounded-xl` (สอดคล้องความโค้งซ้อนของ `MISC-14`)
    - **บรรทัด 1 (Header):** เวลา (`10:00–10:30`, `tabular-nums`) + **ชื่อสัตว์เลี้ยง** (`font-semibold`) + ไอคอนชนิดสัตว์ (`AppSpeciesIcon`)
    - **บรรทัด 2 (Sub):** ประเภท/บริการหลัก + ชื่อเจ้าของ + Badge สถานะสั้น (เช่น `WarningBadge` `รอยืนยัน`, `SuccessBadge` `ยืนยัน`, `InfoBadge` `Q-004`) — กรณีการ์ด 15–20 นาทีที่พื้นที่แนวตั้งจำกัด ให้แสดงบรรทัดเดียวแบบกะทัดรัด + Tooltip / Detail Sheet เมื่อคลิก
    - กรณีการ์ด 2 ใบเวลาทับกันในคอลัมน์เดียวกัน (เช่น คอลัมน์ "ยังไม่ระบุสัตวแพทย์"): คำนวณ Cluster Layout แบ่งความกว้างคอลัมน์เท่าๆ กันข้างกัน (`left: colIndex / totalCols`, `width: 100% / totalCols`)

### 3.4 Week View (7-Day Time-Grid)
- แสดง **7 คอลัมน์ (จันทร์ – อาทิตย์)** ของสัปดาห์ที่เลือก + แกนเวลาแนวตั้งฝั่งซ้าย
- แสดงนัดหมายของสัตวแพทย์ทั้งหมดที่เลือกใน Sidebar (แสดงชื่อย่อหมอบนการ์ดด้วย เช่น `· หมอสมศักดิ์`)
- หากวันที่ใดคลินิกปิด (`core.clinic_closures`) แรเงาทั้งคอลัมน์วันนั้นพร้อมชื่อวันหยุดที่หัวตาราง
- รองรับ **Drag & Drop ข้ามวันและเปลี่ยนเวลา** (เปิด Confirm Reschedule Dialog เช่นเดียวกับ Day View) และคลิกหัววันที่เพื่อกระโดดเข้า **Day View** ของวันนั้นได้ทันที

### 3.5 Month View — iPadOS Split Agenda
- แบ่ง 2 ส่วนในพื้นที่ Calendar Main Panel:
  - **ซ้าย/บน (`flex-1`):** Month Calendar Grid 7 คอลัมน์ x 5–6 แถว (แต่ละช่องเป็นวันที่กดเลือกได้ + แสดง Event Pills สูงสุด 3 รายการและ `+ อีก N รายการ` หรือ Dot Summary เพื่อไม่ให้แถวยืดสูงผิดสัดส่วน + แสดงวันปิดคลินิก)
  - **ขวา (`w-80 xl:w-96` บน Desktop / ด้านล่างบน Mobile):** **Daily Agenda Panel** แสดงรายการนัดหมาย + บล็อกเวลาสัตวแพทย์ของ `selectedDate` เรียงตามเวลา พร้อมปุ่มลัด `+ จองนัดวันนี้`, เช็คอิน, หรือคลิกเปิด Detail Sheet

### 3.6 Responsive Behavior บน Mobile (`< md`)
- **Tab `ปฏิทิน` บน Mobile:**
  - ซ่อน Persistent Sidebar เปลี่ยนเป็นแถบ **iOS 7-Day Week Strip** กะทัดรัดด้านบน + ปุ่ม `ตัวกรอง & ปฏิทินเดือน` (เปิด Sheet)
  - ในโหมด **วัน (Day)**: แสดง Select เลือกดู `"หมอทุกคน (รวม)"` หรือเลือกทีละ 1 หมอ เพื่อให้ Timeline เต็มหน้าจอมือถือโดยไม่ต้องเลื่อนแนวนอน 4 คอลัมน์ (ยังคง Horizontal Swipe/Scroll เป็นตัวเลือกในโหมดเทียบหมอ)
  - แตะค้าง/ปุ่ม "เลื่อนนัด" ใน Detail Sheet เป็นช่องทางหลักบนมือถือ แทนการลาก Drag & Drop ที่เสี่ยงพลาดบนจอเล็ก

---

## 4. รายละเอียดมุมมอง "รายการ" (List Tab & Search Toolbar)

### 4.1 Search Toolbar (อยู่ในแท็บ "รายการ" เท่านั้น)
ประกอบภายใน `<AppCard>` รูปแบบเดียวกับ [OwnersToolbar](file:///d:/ravenique/vet-clinic-web/src/client/features/owners/components/dashboard/owners-toolbar.tsx) และ [QueueToolbar](file:///d:/ravenique/vet-clinic-web/src/client/features/queue/components/board/queue-toolbar.tsx):
- **แถวที่ 1 (Search & Primary Filters — `flex flex-col gap-4 lg:flex-row`):**
  1. `AppInputGroup` ช่องค้นหา (`type="search"`, ปุ่มล้าง `×` คืนโฟกัสตาม `USAB-05`): ค้นหา `APT-...`, ชื่อสัตว์เลี้ยง, `PET-...`, ชื่อเจ้าของ, เบอร์โทร, เหตุผลนัด
  2. Date Range Preset (`ToggleGroup` แบบ Single Select — `USAB-07`, `USAB-09`):
     - `TODAY` (**วันนี้**)
     - `NEXT_7_DAYS` (**7 วันข้างหน้า** — **ค่าเริ่มต้น**)
     - `NEXT_30_DAYS` (**30 วันข้างหน้า**)
     - `ALL` (**ทั้งหมด**)
     - `CUSTOM` (**กำหนดเอง** — เปิด `Popover` เลือกช่วงวันที่ด้วย `AppCalendar mode="range"`)
  3. Select สัตวแพทย์ (`ทั้งหมด`, `ยังไม่ระบุสัตวแพทย์`, รายชื่อหมอ)
  4. Column Visibility Picker (แบบ `OwnersColumnPicker` ด้วย `usePersistedColumns`)
- **แถวที่ 2 (Quick Filter Chips — `AppQuickFilters`):**
  - ใช้ [app-quick-filters.tsx](file:///d:/ravenique/vet-clinic-web/src/client/shared/components/app-quick-filters.tsx) พร้อมตัวนับรายการที่ตรงเงื่อนไขและปุ่ม `ล้างทั้งหมด` (`USAB-02`):
    - `PENDING_CONFIRMATION` (รอยืนยันนัด)
    - `CONFIRMED` (ยืนยันแล้ว)
    - `CHECKED_IN_OR_ACTIVE` (มาถึง/กำลังตรวจ)
    - `NEEDS_FOLLOW_UP_CALL` (ติดต่อไม่ได้/ปฏิเสธนัด)
    - `SURGERY_OR_DENTAL` (ผ่าตัด/ทันตกรรม)
    - `SHOW_CLOSED_OR_CANCELLED` (รวมเสร็จสิ้น/ยกเลิก/ไม่มา/เลื่อน)

### 4.2 ตารางและคอลัมน์ใน `AppDataTable` (Desktop) / Card List (Mobile)

| Column ID | หัวคอลัมน์ | เนื้อหาและการจัดรูปแบบ | Sortable | ซ่อนได้ |
| :--- | :--- | :--- | :---: | :---: |
| `schedule` | วัน-เวลานัด | วันที่ พ.ศ. (`formatThaiShortDate`), ช่วงเวลา `HH:mm–HH:mm น.` (`tabular-nums`), และเลขที่นัด `APT-...` (`font-mono`) | ใช่ (Default `asc` วัน-เวลาใกล้สุดก่อน) | ไม่ |
| `patient` | สัตว์เลี้ยง / เจ้าของ | ไอคอนชนิดสัตว์ + ชื่อสัตว์ + สายพันธุ์, ชื่อเจ้าของ + เบอร์โทร (`formatPhoneNumber`) + ป้าย PDPA `APPOINTMENT` หากไม่ยินยอม | ใช่ | ไม่ |
| `typeAndServices` | ประเภท & บริการ | Tag สีประเภทการนัด + รายชื่อบริการที่จอง (เช่น `วัคซีนรวมสุนัข · 30 นาที`) + `appointment_reason` (truncate 1 บรรทัด) | ไม่ | ได้ |
| `veterinarian` | สัตวแพทย์ | ชื่อสัตวแพทย์ หรือ Warning Text `ยังไม่ระบุหมอ` | ใช่ | ได้ |
| `confirmation` | การยืนยัน / ช่องทาง | Badge `confirmation_status` + ช่องทางจอง (`COUNTER`, `PHONE`, `LINE_OA`, `OTHER`) | ไม่ | ได้ |
| `status` | สถานะนัด | Badge `booking_status` (`WarningBadge` / `InfoBadge` / `SuccessBadge` / `NegativeBadge` / `GhostBadge`) + เลขคิว `Q-NNN` หากเช็คอินแล้ว | ใช่ | ไม่ |
| `actions` | การดำเนินการ | Quick Action ตามสถานะ (เช่น `ยืนยันนัด` หรือ `เช็คอินเข้าคิว`) + ปุ่มเมนู `...` (ดูรายละเอียด, เลื่อนนัด, ไม่มา, ยกเลิก) | ไม่ | ไม่ |

---

## 5. Complete States: Loading, Empty, Error & Thai Typography

เพื่อให้ครอบคลุมทุก Edge States ตาม `ux-architect` (`MISC-13`, `MISC-15`, `MISC-16`, `TYPO-06`) และ `CLI-20`, `CLI-21`:
1. **Loading (> 400ms):**
   - Calendar View: แสดง `<Skeleton>` จำลอง Sidebar (Mini Calendar + Vet list) และคอลัมน์ตารางเวลา (ห้ามแสดงหน้าจอว่างค้าง)
   - List View: ใช้ `isLoading` built-in ของ `AppDataTable`
2. **Empty States แยกตามบริบท (`MISC-15`):**
   - **คลินิกปิดทำการในวันที่เลือก:** แสดง `Empty` อธิบายชื่อวันหยุดจาก `core.clinic_closures` พร้อมปุ่ม `ไปวันเปิดทำการถัดไป`
   - **ไม่ได้เลือกสัตวแพทย์ใน Sidebar เลย:** แสดง `Empty` แนะนำให้เปิดอย่างน้อย 1 คอลัมน์ พร้อมปุ่ม `แสดงสัตวแพทย์ทั้งหมด`
   - **วันนั้นไม่มีนัดหมายเลย (แต่คลินิกเปิด):** Time-grid ยังคงแสดงตารางเวลาว่างและเวรหมอปกติ + แถบแนะนำด้านบนหรือใน Agenda Panel ให้คลิกสล็อตเวลาหรือกด `+ สร้างนัดหมาย`
   - **ค้นหา/กรองในแท็บ "รายการ" แล้วไม่พบ:** แสดง `Empty` พร้อมปุ่ม `ล้างตัวกรองทั้งหมด` และ `สร้างนัดหมายใหม่`
3. **Long Text & Thai Diacritics (`TYPO-06`, `MISC-10`):**
   - ชื่อเจ้าของ/สัตว์/อาการที่ยาวเกินความกว้างการ์ดใน Time-grid ให้ใช้ `truncate` / `line-clamp-1` คู่กับ `leading-relaxed` บน Description และเปิดอ่านฉบับเต็มใน Detail Sheet (ห้าม Clip ตัวเลขเวลาหรือรหัสนัด `APT-...` / `Q-...`)
4. **Spacing & Border Discipline (`CLI-15`, `CLI-21`):**
   - ทุก Component ใน `features/appointments/**` ใช้ Flex/Grid `gap-2`, `gap-4`, `gap-6`, `gap-8` เท่านั้น และไม่ใช้ `border-*` / `ring-*` โดยตรง
