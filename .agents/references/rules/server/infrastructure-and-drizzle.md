# Infrastructure, Drizzle & Performance Reference (`SRV-13` – `SRV-16`)

เอกสารอธิบายเหตุผลและตัวอย่างสำหรับ Infrastructure Layer (`src/server/infrastructure/`), Drizzle ORM และ Transaction Isolation

---

## `SRV-13`: Encapsulation ของ Mapping ระหว่าง Persistence Row กับ Domain Entity

- **แนวทางปฏิบัติ**: Implement Repository Interface จาก Domain ไว้ใน `src/server/infrastructure/<module>/` พร้อมเมธอดภายในแบบ `private toEntity(row): Entity` เพื่อแปลง Drizzle Row หรือ API Response กลับเป็น Domain Entity ห้ามให้ Persistence Details (เช่น table columns, drizzle helpers, database jsonb shapes) รั่วไหลออกไปภายนอก Repository Class
- **เหตุผล (WHY)**: แยก Database Schema / External Payload (Data Model) ออกจาก Domain Entity (Behavioral Model) เพื่อให้แต่ละฝั่งปรับโครงสร้างได้อย่างอิสระ

---

## `SRV-14`: ลด Database Round-trips (Single Round-trip & Anti-N+1)

- **แนวทางปฏิบัติ**: ใช้ความสามารถของ Database ให้จบใน Single Round-trip:
  - ใช้ Upsert (`onConflictDoUpdate`) แทนการ Query ตรวจสอบก่อน Insert
  - ใช้ `WHERE` conditions ร่วมกับ `.returning()` ใน `UPDATE` / `DELETE` จบในคำสั่งเดียว
  - ป้องกัน N+1 Queries ด้วย Batch Query, Joins หรือ Relational Queries
  - ห้ามทำ Double Query โดยไม่จำเป็น (เช่น `SELECT` ทั้งแถวมาตรวจก่อนสั่ง `DELETE` ทั้งที่ `WHERE` ดักเงื่อนไขได้)
- **เหตุผล (WHY)**: Network Round-trip ไปยัง Database คือหนึ่งในคอขวดหลักของประสิทธิภาพ การลด Round-trip ช่วยลด Latency และ Connection Load อย่างมหาศาล

### ตัวอย่าง (`SRV-14`)

```typescript
// ❌ Bad: Double Round-trip (SELECT ก่อนแล้วค่อย DELETE)
const existing = await db.query.owners.findFirst({ where: eq(owners.id, id) });
if (!existing) return false;
await db.delete(owners).where(eq(owners.id, id));

// ✅ Good: Single Round-trip ด้วย WHERE + returning()
const deleted = await db
  .delete(owners)
  .where(and(eq(owners.id, id), eq(owners.version, expectedVersion)))
  .returning({ id: owners.id });

return deleted.length > 0;
```

---

## `SRV-15`: รองรับ Read-heavy Operations ด้วย CQRS Query Projections

- **แนวทางปฏิบัติ**: สำหรับ Use Case ที่อ่านข้อมูลอย่างเดียว (Read-only / Search / Complex Pagination) และไม่มีการแก้ไขสถานะ อนุญาตให้ Query และ Map ข้อมูลออกเป็น DTO โดยตรง (Direct Projection) โดยไม่ต้อง Reconstitute ทั้ง Aggregate Root
- **เหตุผล (WHY)**: การ Reconstitute Aggregate Root ทั้งก้อนมี Overhead สูงสำหรับชุดข้อมูลขนาดใหญ่ การทำ Read Model Direct Projection ช่วยประหยัด CPU, Memory และ Query Time

---

## `SRV-16`: Transaction / Request Context Isolation ผ่าน `AsyncLocalStorage`

- **แนวทางปฏิบัติ**: ให้ Infrastructure ควบคุม Transaction Context (เช่น `AsyncLocalStorage` ใน `src/server/infrastructure/drizzle/`) หรือ Request Context (เช่น `src/server/infrastructure/http/request-context.ts`) เพื่อให้ Repository สลับใช้ `tx` เมื่ออยู่ใน Transaction และ `db` เมื่ออยู่นอก Transaction โดยอัตโนมัติ ห้ามส่ง Transaction Object (`tx`, `DrizzleTx`, `Client`) ผ่านพารามิเตอร์ของ Repository Method ใน Domain Interface เด็ดขาด
- **เหตุผล (WHY)**: เพื่อรักษาความบริสุทธิ์ของ Domain Repository Interface ตาม Dependency Inversion Principle ไม่ให้รายละเอียดการเชื่อมต่อหรือการจัดการ Transaction ของ Database หลุดเข้ามาปนเปื้อนในสัญญาของ Domain

### ตัวอย่าง (`SRV-16`)

```typescript
// ❌ Bad: รั่วไหล Drizzle Transaction เข้าไปใน Domain Interface
export interface IOwnerRepository {
  save(owner: Owner, tx?: DrizzleTransaction): Promise<void>;
}

// ✅ Good: Domain Interface บริสุทธิ์, Infrastructure ดึง tx/db จาก AsyncLocalStorage
export interface IOwnerRepository {
  save(owner: Owner): Promise<void>;
}

// ใน Infrastructure Repository:
const executor = getDrizzleTx() ?? db;
await executor.insert(ownersTable).values(row);
```
