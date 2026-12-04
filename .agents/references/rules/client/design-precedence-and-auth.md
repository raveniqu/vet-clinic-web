# Design Precedence, Shadcn Primitives & Auth Reference (`CLI-10` – `CLI-16`)

เอกสารอธิบายลำดับความสำคัญด้าน Design, กฎ Read-Only ของ shadcn, ข้อห้าม `border-*`/`ring-*` และสถาปัตยกรรม Auth ฝั่ง Client

---

## `CLI-10`: Design จาก User คือ Requirement ไม่ใช่ Suggestion

- **แนวทางปฏิบัติ**: เมื่อ User มี Design, Mockup, Screenshot หรือ UI Spec ให้ถือเป็น Source of Truth สูงสุด ห้ามแก้ Layout, Spacing, Typography, Component หรือ Interaction ของ Design โดยพลการ
- **เหตุผล (WHY)**: งานออกแบบคือสิ่งที่ผ่านการคิดและตัดสินใจทางธุรกิจ/ผู้ใช้มาแล้ว การดัดแปลงตามความสะดวกของ Developer/Agent จะทำลาย Intent เดิมและสร้างความขัดแย้งกับ Requirement ของผู้ใช้

---

## `CLI-11`: User เป็นผู้ตัดสิน Trade-off ด้าน Product/UI

- **แนวทางปฏิบัติ**: หากจำเป็นต้องเปลี่ยน Design ของ User ต้องขออนุญาตก่อน พร้อมระบุว่าจะเปลี่ยนอะไร ที่ไหน และเพราะอะไร ห้ามเปลี่ยน Design ด้วยเหตุผลด้าน preference, convenience หรือความเห็นส่วนตัวของ Agent
- **เหตุผล (WHY)**: การตัดสินใจปรับเปลี่ยนดีไซน์หรือพฤติกรรม UI เป็นความรับผิดชอบของ Product Owner / User เท่านั้น การขออนุญาตอย่างโปร่งใสช่วยรักษา Trust และได้ผลลัพธ์ตรงความต้องการจริง

---

## `CLI-12`: รักษา Design Language ให้สม่ำเสมอเมื่อไม่มี User Design

- **แนวทางปฏิบัติ**: เมื่อไม่มี Design จาก User ให้อิง Existing Repository Design และ `.agents/skills/shadcn/rules/**/*.md` ห้ามออกแบบจาก preference ส่วนตัว หรือ pattern ภายนอกที่ไม่สอดคล้องกับ Repo
- **เหตุผล (WHY)**: เพื่อให้ทุกหน้าจอในแอปพลิเคชันมีความกลมกลืนเป็นอันหนึ่งอันเดียวกัน (Visual Consistency) และใช้ประโยชน์จาก Patterns หรือ Tokens ที่ถูกวางรากฐานไว้แล้ว

---

## `CLI-13`: ลำดับความสำคัญด้าน Design (Precedence)

- **แนวทางปฏิบัติ**: ยึดลำดับ **`User Design → Existing Repository Design → shadcn rules`** เสมอ ห้ามคิดหรือเปลี่ยน Design เองโดยไม่ได้รับความเห็นชอบจาก User
- **เหตุผล (WHY)**: ลำดับความสำคัญที่ชัดเจนช่วยขจัดความคลุมเครือเมื่อเกิดความขัดแย้งทาง Design และรับประกันว่า Requirement ของ User จะได้รับการเคารพสูงสุดเสมอ

---

## `CLI-14`: `src/client/shared/shadcn/**` เป็น Read-Only Primitive Layer

- **แนวทางปฏิบัติ**: ถือ `src/client/shared/shadcn/**` เป็น Read-Only Primitive Layer และสร้าง Application Wrapper ใน `src/client/shared/components/**` (เช่น `app-link.tsx`, `app-card.tsx`, `app-field.tsx`, `app-shell.tsx`) ตาม responsibility ห้ามแก้หรือ customize `src/client/shared/shadcn/**` โดยตรง
- **เหตุผล (WHY)**: shadcn primitives เป็น Unstyled/Headless Primitives พื้นฐานระดับระบบ การไม่แก้ไขโค้ดโดยตรงช่วยให้อัปเกรดง่าย ไม่เกิด Breaking Change กับ Feature อื่น และแยก Application Logic ออกเป็น Wrapper ชั้นนอกอย่างสะอาด

---

## `CLI-15`: Visual Boundary ต้องมาจาก Primitive Component เท่านั้น (ห้าม `border-*` / `ring-*` เอง)

- **แนวทางปฏิบัติ**: ใช้ Border, Ring และ Shadow ผ่าน Primitive Component ของ shadcn หรือ Wrapper ใน `src/client/shared/components/**` เท่านั้น เช่น ใช้ `<Card>` / `<AppCard>` สำหรับกรอบคอนเทนเนอร์, `<Separator />` สำหรับเส้นคั่นแบ่งส่วน หรือ Component Variant สำเร็จรูป (`<Button variant="outline">`) **ห้ามเติม `border-*` หรือ `ring-*` ใน `className` โดยเด็ดขาด** (เช่น `<div className="border">`, `<div className="border border-border">`, `<div className="ring-1 ring-border">` หรือ custom border/ring อื่นๆ)
- **เหตุผล (WHY)**: เพื่อรักษาความสม่ำเสมอของ Design System ทั้งระบบ Visual Boundary ต้องถูกควบคุมผ่าน Semantic Tokens (`--border`, `--ring`, `--input`) และรัศมีความโค้ง (`--radius`) ของ Primitive Component เพื่อป้องกันความคลาดเคลื่อนของสี รัศมี และการแสดงผลที่ผิดเพี้ยนเมื่อสลับ Theme (Light/Dark Mode)

### ตัวอย่าง (`CLI-15`)

```tsx
// ❌ Bad: ใส่ border-* หรือ ring-* บน div/element เอง
<div className="rounded-lg border border-border p-4">
  ...
</div>
<div className="ring-1 ring-border/50">...</div>

// ✅ Good: ใช้ Primitive Component จาก Design System หรือ Separator
<Card>
  <CardContent className="p-4">...</CardContent>
</Card>
<Separator />
<Button variant="outline">Cancel</Button>
```

---

## `CLI-16`: แยก Auth Logic ออกจาก Presentation

- **แนวทางปฏิบัติ**: รองรับทั้งรูปแบบ Dedicated Auth Routes (เช่น `/sign-in`, `/sign-up` ภายใต้ `_public` คู่กับ Route Guard `beforeLoad` ใน `_private` / `_auth`) และรูปแบบ Modal-based Auth / Polite Auth Gate ตามที่โปรเจกต์กำหนด ห้ามจัดการ Logic การ Sign-in / Sign-up หรือตรวจสอบ Session โดยตรงภายใน Screen และ Component ให้แยก Logic ผ่าน Route `beforeLoad`, Feature Hooks และ TanStack Query Caches เท่านั้น
- **เหตุผล (WHY)**: เพื่อให้สถาปัตยกรรม Auth ยืดหยุ่นต่อผู้ให้บริการอย่าง Better Auth หรือ Clerk และรองรับ UX ทั้งแบบเปลี่ยนหน้าและแบบ Modal โดยยังคงรักษาความเป็น Pure Presentation (Zero Props) ของ UI Components อย่างเคร่งครัด
