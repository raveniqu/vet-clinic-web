# Routes, Screens & Zero Props Reference (`CLI-01` – `CLI-05`)

เอกสารอธิบายเหตุผลและตัวอย่างของสถาปัตยกรรม **Zero Props** ใน `src/routes/` และ `src/client/features/`

---

## `CLI-01`: Route รู้เพียงว่า URL ใช้ Screen ใด

- **แนวทางปฏิบัติ**: ให้ Route UI render ผ่าน `src/client/features/**/screens/*.tsx` หรือ `src/client/features/**/screen.tsx` ห้าม Route ประกอบ UI จาก `features/**/components/*` โดยตรง
- **เหตุผล (WHY)**: เพื่อแยก Routing Concerns (URL, route params, loader, metadata) ออกจาก UI Structure และรักษาขอบเขตความเป็นเจ้าของ (Feature Ownership) ให้ Feature ควบคุมหน้าตาและการจัดวางด้วยตนเอง

---

## `CLI-02`: Screen คือ Composition Root แบบ Zero Props

- **แนวทางปฏิบัติ**: ให้ `features/**/screens/*.tsx` หรือ `features/**/screen.tsx` ทำหน้าที่ประกอบโครงสร้าง Layout และเรียก Feature Components จาก `features/**/components/*.tsx` แบบ Zero Props ห้าม Route ประกอบ UI ย่อยโดยตรง และห้ามส่ง State, Data, Behavior, Callback, Configuration, `children`, `className` หรือค่าใดๆ ผ่าน props เข้า `features/**/components/*`
- **เหตุผล (WHY)**: ยึดหลัก Zero Props Architecture ตัดปัญหา Prop Drilling ขจัดความเปราะบางของ Component Interfaces และทำให้แต่ละ Component เป็นอิสระในการจัดวางหรือสลับตำแหน่งโดยไม่กระทบ Data Contract

---

## `CLI-03`: Screen และ Component เป็น Pure Presentation (ห้ามมี Logic)

- **แนวทางปฏิบัติ**: ให้ `features/**/screens/*.tsx` และ `features/**/components/*.tsx` ทำหน้าที่เฉพาะ Declarative UI และ Layout เท่านั้น State, Data Fetching, Data Transformation/Calculation, Event Handling และ UI Interaction ทั้งหมดต้องถูก encapsulate อยู่ใน `features/**/hooks/*.ts` ห้ามเขียน Business Logic, Data Calculation/Filter หรือจัดการ State ใน Screen/Component และห้ามประกาศ Props, รับ parameter, destructure props หรือใช้ React props mechanism ใดๆ ภายใน Feature Components
- **เหตุผล (WHY)**: แยก Presentation ออกจาก Interaction & Logic โดยเด็ดขาด ทำให้ UI อ่านง่าย ทดสอบ State และ Logic ได้สะดวกผ่าน Unit Tests โดยไม่ต้อง Mount DOM และป้องกัน Logic ปะปนกับ Markup

---

## `CLI-04`: ห้ามซ่อน Props ไว้หลัง Inferred Type จาก Hook

- **แนวทางปฏิบัติ**: ออกแบบ Hook API ให้ Component เรียกเฉพาะ scope ที่ตนรับผิดชอบ เช่น `useCustomersCard()`, `useCustomersActions()` ห้ามลักไก่ย้าย Props ไปไว้ใน Hook แล้วนำกลับมาสร้าง Props Type เช่น `ReturnType<typeof useX>`, `typeof hook`, `Pick<ReturnType<...>>`, `ComponentProps`, `Parameters` หรือ pattern เทียบเท่า
- **เหตุผล (WHY)**: การซ่อน Props Type ไว้หลัง Hook Inferred Type เป็นเพียงการเปลี่ยนรูปแบบแต่ยังคงมี Coupling และการผูกติดข้อมูลแบบ Prop Drilling อยู่ การให้ Component เรียก Hook ที่เจาะจง scope ตัวเองโดยตรงช่วยรักษา Local Ownership ที่แท้จริง

---

## `CLI-05`: ป้องกัน Hook เป็น "กระสอบ Props" และรักษา Local Ownership

- **แนวทางปฏิบัติ**: ให้ Component เรียก Hook ที่เหมาะสมด้วยตนเอง และใช้ค่าจาก Hook ภายใน Component นั้นโดยตรง ห้ามเอา Hook result จาก Parent แล้ว spread หรือส่งต่อให้ Child เช่น `<Child {...useX()} />`, `<Child {...state} />` หรือ `<Child data={hook.data} />`
- **เหตุผล (WHY)**: ป้องกันปัญหา Parent กลายเป็น God Component ที่ต้องแบกรับ State แทนลูกๆ และลด Re-render Cascade ที่ไม่จำเป็นเมื่อ State ใน Child ตัวใดตัวหนึ่งเปลี่ยนแปลง

### ตัวอย่าง (`CLI-04` & `CLI-05`)

```tsx
// ❌ Bad: ซ่อน props ด้วย ReturnType หรือ spread hook result ให้ลูก
type CardProps = Pick<ReturnType<typeof useOwnersPage>, "owners" | "onSelect">;
function OwnerCard({ owners, onSelect }: CardProps) { /* ... */ }

function OwnersScreen() {
  const page = useOwnersPage();
  return <OwnerCard {...page} />;
}

// ✅ Good: Zero Props — Component เรียก Hook เฉพาะ scope ของตัวเองโดยตรง
function OwnerCard() {
  const { owners, onSelect } = useOwnerCard();
  return /* ... */;
}

function OwnersScreen() {
  return <OwnerCard />;
}
```
