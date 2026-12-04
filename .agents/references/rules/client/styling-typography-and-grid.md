# Styling, Component Granularity, Typography & 8px Grid Reference (`CLI-17` – `CLI-21`)

เอกสารอธิบายเหตุผลและตัวอย่างของการจัดการ CSS Infrastructure, กฎ 1 Component ต่อไฟล์, ลำดับชั้นตัวอักษร (`text-sm`) และระบบระยะห่าง 8px Grid (`gap-*`)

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

## `CLI-20`: รักษาลำดับชั้นตัวอักษร (`text-sm` Base — ห้ามบีบข้อความหลักเป็น `text-xs`)

- **แนวทางปฏิบัติ**:
  - ใช้ `text-sm` (14px) เป็นฐานมาตรฐานตาม shadcn สำหรับเนื้อหาหลัก, `Input`/`ComboboxInput` (`text-base md:text-sm`, placeholder `text-sm`), คำอธิบาย (`SheetDescription`, `DialogDescription`, `ItemTitle`, `ItemDescription`), แจ้งเตือน (`AlertTitle`, `AlertDescription`), `ComboboxItem`, Label (`AppFieldLabel`/`FieldLegend`), ปุ่มโต้ตอบ (`size="sm"` ขึ้นไป) และสรุป Footer โดยแยกน้ำหนักด้วย `font-semibold`/`font-medium`, สี semantic และ `leading-relaxed` เพื่อสระ/วรรณยุกต์ไทย
  - ใช้ `text-xs` (12px) **เฉพาะข้อมูลรองไมโคร**: `Badge`, `AppFieldDescription`, Error, คำบรรยายย่อยใน Stepper และ `ComboboxLabel`
  - ห้ามลดขนาดข้อความหลัก, คำอธิบาย, ปุ่มหลัก (`Button size="xs"`), รายการค้นหา หรือ `ComboboxInput` เป็น `text-xs`, `text-[11px]` หรือ `text-[10px]`
- **เหตุผล (WHY)**: การบีบทุกส่วนเป็น `text-xs` ทำลาย Hierarchy และทำให้ภาษาไทยที่มีสระ/วรรณยุกต์ซ้อนกันอ่านยาก การคงฐาน `text-sm` ช่วยให้สแกนเร็วและเป็นระบบ

### ตัวอย่าง (`CLI-20`)

```tsx
// ❌ Bad: ลดข้อความหลัก/คำอธิบาย/ปุ่มหลักเป็น text-xs หรือ pixel เล็กกว่า
<p className="text-xs text-muted-foreground">รายละเอียดเจ้าของสัตว์เลี้ยง</p>
<Button size="xs">บันทึกข้อมูล</Button>
<span className="text-[11px]">ยอดรวมสุทธิ</span>

// ✅ Good: คงฐาน text-sm + leading-relaxed, ใช้ text-xs เฉพาะ micro metadata
<p className="text-sm leading-relaxed text-muted-foreground">รายละเอียดเจ้าของสัตว์เลี้ยง</p>
<Button size="sm">บันทึกข้อมูล</Button>
<Badge className="text-xs">ใช้งานอยู่</Badge>
<AppFieldDescription className="text-xs">กรอกตัวเลข 13 หลัก</AppFieldDescription>
```

---

## `CLI-21`: คุมระยะห่างด้วย Flex/Grid `gap-*` บนสเกล 8px Grid และปลอด `space-*`

- **แนวทางปฏิบัติ**:
  - ใช้ `flex`/`grid` กับ `gap-2` (8px), `gap-4` (16px), `gap-6` (24px), `gap-8` (32px) เท่านั้น (ในฟิลด์ `gap-2`, กลุ่มปุ่ม/ชิป `gap-2`–`gap-4`, ระหว่าง Section `gap-6`)
  - ยึด Default ของ shadcn Primitive เมื่อตรง 8px Grid (`FieldSet` `gap-6`, `DialogHeader`/`DialogFooter`/`ItemActions` `gap-2`)
  - หาก Default เป็นเลขคี่/ทศนิยม (`Field` `gap-3`, `FieldGroup` `gap-7`, `Item` `gap-3.5`, `ItemContent` `gap-1`, `Alert` `gap-0.5`/`gap-x-2.5`, `SheetHeader` `gap-1.5`, `ComboboxItem` `gap-2.5`) **ให้ส่ง `className` (`gap-2`, `gap-4`, `gap-6`) กำกับที่ Feature โดยไม่แก้ `src/client/shared/shadcn/**`**
  - ห้ามใช้ `space-y-*`/`space-x-*` (ใช้ `flex flex-col gap-*` แทน) และห้ามใช้ `gap-*` ทศนิยม/เลขคี่ (`0.5`, `1`, `1.5`, `2.5`, `3`, `3.5`, `5`, `7`) หรือ padding/margin ครึ่งหน่วย (`py-2.5`, `mt-1.5`) บน Feature Layout
- **เหตุผล (WHY)**: ค่าระยะห่างที่เป็นทศนิยม/เลขคี่ทำให้จังหวะสายตาเพี้ยน สเกล `gap-2`/`4`/`6`/`8` บน Flex/Grid ช่วยให้โครงสร้างตรงกริดและตามมาตรฐาน shadcn

### ตัวอย่าง (`CLI-21`)

```tsx
// ❌ Bad: ใช้ space-y-* หรือค่าครึ่งหน่วย/เลขคี่
<div className="space-y-3 mt-1.5">
  <Field>...</Field>
</div>

// ✅ Good: ใช้ flex/grid + สเกล 8px และ override shadcn default ที่ Feature โดยไม่แก้ shared/shadcn
<div className="flex flex-col gap-4 mt-2">
  <Field className="gap-2">...</Field>
  <FieldGroup className="gap-6">...</FieldGroup>
</div>
```
