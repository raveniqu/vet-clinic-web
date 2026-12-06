# Styling, Component Granularity, Responsive Typography & Spacing Reference (`CLI-17` – `CLI-21`)

เอกสารอธิบายเหตุผลและตัวอย่างของการจัดการ CSS Infrastructure, กฎ 1 Component ต่อไฟล์, ลำดับชั้นตัวอักษรแบบ Responsive (`text-xs` Floor) และระยะห่าง Flex/Grid ฐาน 4px/8px

---

## `CLI-17`: ห้ามสร้าง Custom CSS Classes หรือ Custom Design ใน `src/client/styles/*`

- **แนวทางปฏิบัติ**: ให้ `src/client/styles/*` (เช่น `global.css`) ทำหน้าที่เฉพาะ System-level Infrastructure เท่านั้น ได้แก่ Tailwind CSS v4 directives, Theme Design Tokens (CSS Variables ใน `:root` และ `.dark`), Font Imports และ Base HTML Element Resets ห้ามสร้าง Custom CSS Classes, Utility Classes, Animation Keyframes หรือไฟล์ CSS ย่อยขึ้นมาเองเพื่อตกแต่ง UI หรือแก้ปัญหาเฉพาะจุด
- **เหตุผล (WHY)**: เพื่อป้องกันปัญหา "Shadow CSS" หรือสไตล์แฝงที่อยู่นอกเหนือการควบคุมของ Design System ซึ่งก่อให้เกิด Class Collision, ความไม่สอดคล้องเมื่อสลับ Light/Dark Mode, ปัญหา Global Scope Pollution และ Dead Code ทุก UI Styling ต้องควบคุมผ่าน Tailwind Utilities และ Semantic Tokens โดยตรง

---

## `CLI-18`: ห้ามใช้ Emoji ใน UI เด็ดขาด (หลีกเลี่ยง SLOP Display)

- **แนวทางปฏิบัติ**: ใช้ SVG Icon จาก Lucide (`lucide-react`) หรือ Icon Component/Library ที่มีในโปรเจกต์ในการสื่อความหมาย แสดงสถานะ หรือตกแต่ง UI ห้ามใช้ Emoji ในการแสดงผลภาพ สัญลักษณ์ ไอคอน หรือตกแต่ง UI โดยเด็ดขาด
- **เหตุผล (WHY)**: เพื่อหลีกเลี่ยงการแสดงผลที่ดูด้อยคุณภาพ (SLOP Display) และความไม่สม่ำเสมอของการ Render Emoji ข้ามระบบปฏิบัติการ (OS-dependent rendering) อีกทั้ง Emoji ไม่สามารถคุมขนาดและสีตาม Theme Token (`currentColor`, `stroke`, `fill`) ให้เข้ากับ Design System ได้

---

## `CLI-19`: 1 ไฟล์ต่อ 1 Component (ยกเว้น Shared Primitives)

- **แนวทางปฏิบัติ**: กำหนดให้ 1 ไฟล์ `.tsx` สร้างได้เพียง 1 Component เท่านั้น เพื่อรักษา Single Responsibility อนุญาตให้มีหลาย Component ในไฟล์เดียวกันได้เฉพาะ Primitive กลางใน `src/client/shared/components/*` และ `src/client/shared/shadcn/**` เพื่อรองรับ Composition / Presentation Pattern (เช่น `AppShellRoot`, `AppShellHeader`) ห้ามสร้างหลาย Component ในไฟล์เดียวกันใน `features/**`, `screens/`, `core/**` และห้ามประกาศ Nested Component ภายใน Function Body ของ Component อื่นโดยเด็ดขาด
- **เหตุผล (WHY)**: เพื่อป้องกันการสร้าง Sub-components ย่อยเพื่อแอบส่ง Props ขัดกับ Zero Props Architecture, ตัดปัญหา React unmount/remount จาก Nested Function Closure และทำให้ Feature Components แต่ละตัวถูกผูกกับ Hook ประจำตัวได้อย่างเป็นอิสระและโปร่งใส

---

## `CLI-20`: Responsive Typography & Control Sizing (`text-xs` Floor, Role-Based)

- **แนวทางปฏิบัติ**:
  - **เพดานขั้นต่ำ (Minimum Floor)**: ห้ามใช้ตัวอักษรที่เล็กกว่า `text-xs` (`12px`) เช่น `text-[11px]`, `text-[10px]` โดยเด็ดขาด
  - **แยกตามบทบาทข้อความ (Role-Based) และเปิดอิสระข้าม Breakpoint (`xs:` / `sm:` / `md:` / `lg:`)**: สามารถปรับขนาดขึ้นหรือลงข้าม breakpoint ได้ตามความเหมาะสมของ layout ตราบใดที่ทุกขนาดจอยังคงผ่านเกณฑ์ของ Role นั้น:
    - **Primary Copy & Main Controls (`>= text-sm`)**: เนื้อหาหลัก, Form Labels (`AppFieldLabel`, `FieldLegend`), คำอธิบายหลักของ Sheet/Dialog, Alerts, รายการเลือก (`ComboboxItem`) และสรุป Footer ต้องใช้ฐาน `text-sm` (14px) ขึ้นไป โดยแยกน้ำหนักด้วย `font-semibold`/`font-medium` และสี semantic
    - **Inputs & Placeholders (`>= text-xs md:text-sm`)**: `Input`, `Textarea` และ `ComboboxInput` (รวมถึง `placeholder`) ต้องไม่เล็กกว่า `text-xs` บนจอเล็ก (`< md`) และต้อง `>= text-sm` บนเดสก์ท็อป (`md:`+) *(ค่า default ของ shadcn คือ `text-base md:text-sm` ซึ่งช่วยกัน iOS auto-zoom บนมือถือด้วย)*
    - **Secondary Metadata & Dense UI (`>= text-xs`)**: อนุญาตให้ใช้ `text-xs` (12px) ได้อย่างอิสระสำหรับข้อมูลรอง, `Badge`, `AppFieldDescription`, Error, `ItemDescription`/`PopoverDescription` รอง, Stepper/Combobox sublabels, timestamps และมุมมองข้อมูลแน่น (เช่น Calendar, Table cells)
    - **การอ่านภาษาไทย (`leading-relaxed`)**: เนื้อหาและคำอธิบายภาษาไทยแบบหลายบรรทัดต้องใส่ `leading-relaxed` เพื่อกันสระและวรรณยุกต์ซ้อนกัน ส่วนหัวข้อ/Title สามารถใช้ `leading-tight` หรือ `leading-snug` ได้
  - **ขนาดปุ่มและ Controls ตามบทบาท**:
    - **Primary CTAs** (ปุ่มส่งฟอร์ม, Footer ใน Dialog/Sheet): ใช้ `size="sm"` (`h-8`) หรือ `default` (`h-9`) ขึ้นไป
    - **Page Header Actions** (ปุ่มประจำหน้าหลัก เช่นใน `AppDashboardActions`): ใช้ `size="icon-sm"` บน Mobile (`< md`) และ `size="default"` บน `md:` ขึ้นไป (เช่น `size={isMobile ? "icon-sm" : "default"}` คู่กับ `<span className="sr-only md:not-sr-only">`)
    - **Secondary / Dense Controls**: อนุญาต `Button size="xs"`, `size="icon-xs"` และ `Item size="xs"` สำหรับปุ่มรองในแถวตาราง, chip, inline action หรือปฏิทิน (คำนึงถึงระยะกดบนมือถือให้ใช้งานถนัด)
- **เหตุผล (WHY)**: การแบ่งตามบทบาทแทนการล็อกชื่อ Component ทำให้หน้าจอข้อมูลแน่น (เช่น ปฏิทิน ตาราง หรือ Header บนมือถือ) จัดวางได้สมดุลทุกระดับหน้าจอโดยไม่เสีย Typographic Hierarchy ขณะเดียวกันการคุมเพดาน `>= 12px` และ `leading-relaxed` ยังคงรักษาความชัดเจนของตัวอักษรภาษาไทยได้ครบถ้วน

### ตัวอย่าง (`CLI-20`)

```tsx
// ❌ Bad: เล็กกว่า 12px, ย่อข้อความหลักเป็น text-xs, หรือไม่ปรับปุ่ม Header บน Mobile
<span className="text-[11px]">ยอดรวมสุทธิ</span>
<p className="text-xs text-muted-foreground">เนื้อหารายละเอียดหลักของหน้า...</p>
<AppInputGroupInput className="text-xs md:text-xs" placeholder="ค้นหา..." />

// ✅ Good: ยึด Role Floor, Responsive ตามบริบท, และ Header Actions ใช้ icon-sm / default
<p className="text-sm leading-relaxed text-foreground">เนื้อหารายละเอียดหลักของหน้า</p>
<InfoBadge className="text-xs md:text-sm">081-234-5678</InfoBadge>
<AppFieldDescription className="text-xs leading-relaxed">กรอกตัวเลข 13 หลัก</AppFieldDescription>
<AppInputGroupInput className="text-xs placeholder:text-xs md:text-sm md:placeholder:text-sm" />

// Page Header Action (เช่นใน AppDashboardActions)
<Button type="button" size={isMobile ? "icon-sm" : "default"} onClick={handleAction}>
  <Plus aria-hidden="true" />
  <span className="sr-only md:not-sr-only">เพิ่มรายการ</span>
</Button>

// Secondary / Compact row action
<Button type="button" variant="ghost" size="xs">คัดลอก</Button>
```

---

## `CLI-21`: Responsive Flex/Grid Spacing (4px+ Integer Scale และปลอด `space-*` / `.5`)

- **แนวทางปฏิบัติ**:
  - ใช้ `flex`/`grid` กับค่า `gap-*` และ `p-*`/`m-*` ที่เป็นจำนวนเต็มบนสเกลฐาน 4px+ (`gap-1` 4px, `gap-2` 8px, `gap-3` 12px, `gap-4` 16px, `gap-6` 24px, `gap-8` 32px) รวมถึงใช้ร่วมกับ responsive prefix ได้อย่างยืดหยุ่น (เช่น `gap-2 md:gap-4`, `p-2 md:p-4`) โดยยังคงแนะนำจังหวะ **8px (`gap-2`/`4`/`6`/`8`)** สำหรับโครงสร้างหลักของหน้าและ Section
  - เมื่อต้องปรับแต่ง Component ของ shadcn ที่มีค่า default เป็น `.5` (`Item` `gap-3.5`, `Alert` `gap-0.5`/`gap-x-2.5`, `SheetHeader` `gap-1.5`, `ComboboxItem` `gap-2.5`) ให้ส่ง `className` ด้วยจำนวนเต็ม (เช่น `gap-2`, `gap-4`) กำกับที่ Feature โดยไม่แก้ไข `src/client/shared/shadcn/**`
  - **ห้าม** ใช้ `space-y-*` / `space-x-*` (ใช้ `flex flex-col gap-*` แทน) และ **ห้าม** ใช้ระยะห่างทศนิยม `.5` (`0.5`, `1.5`, `2.5`, `3.5`, `py-2.5`, `mt-1.5`) บน Feature Layout
- **เหตุผล (WHY)**: การใช้ Flex/Grid `gap-*` แทน `space-*` ป้องกันบั๊ก margin ค้างเมื่อซ่อน element หรือ wrap บรรทัดแบบ Responsive ส่วนการงดค่าทศนิยม `.5` ช่วยคุมจังหวะสายตาให้เป็นระเบียบ ขณะที่การเปิดใช้สเกลจำนวนเต็ม 4px+ (`gap-1`, `gap-3` และ responsive prefixes) ช่วยให้จัดวาง UI บนจอเล็กหรือส่วนที่แน่นได้อย่างคล่องตัว

### ตัวอย่าง (`CLI-21`)

```tsx
// ❌ Bad: ใช้ space-y-* หรือค่าทศนิยม .5 บน Feature Layout
<div className="space-y-3 mt-1.5">
  <div className="flex gap-2.5 py-2.5">...</div>
</div>

// ✅ Good: ใช้ flex/grid + integer scale (4px/8px) แบบ Responsive และ override .5 ของ shadcn เมื่อต้องการ
<div className="flex flex-col gap-2 md:gap-4 mt-2">
  <Alert className="gap-2 has-[>svg]:gap-x-4">...</Alert>
  <div className="flex items-center gap-1 px-2 py-1 md:gap-2 md:py-2">...</div>
</div>
```
