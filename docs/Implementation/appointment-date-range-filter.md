# แผนการพัฒนา: Appointment Date Range Filter & Google Calendar Navigation

เอกสารนี้สรุปแนวทางการออกแบบและขั้นตอนการพัฒนา (Implementation Plan) สำหรับระบบนำทางวันที่ (Date Navigation) และตัวกรองช่วงเวลา (Range Selector) ในหน้า Appointments ให้ทำงานแบบเดียวกับ **Google Calendar** โดยอ้างอิงตามสถาปัตยกรรม TanStack Router + React Context + `date-fns` ของโปรเจกต์

---

## 1. สรุปผลการตัดสินใจ (Design Decisions)

จากการระดมความคิดร่วมกัน เราได้ข้อสรุปหลัก 4 ข้อดังนี้:

1. **URL `date` Format (`YYYY-MM-DD`)**:
   - ใช้ ISO Date (`YYYY-MM-DD`) เป็น **anchor date** ใน query parameter `?date=2026-12-10` เสมอ
   - หากไม่มี `date` ใน URL (หรือค่าไม่ถูกต้อง) ให้ fallback เป็นวันที่ปัจจุบัน (`today`)
   - ปุ่ม **"วันนี้ / สัปดาห์นี้ / เดือนนี้"** จะรีเซ็ต `date` กลับเป็นวันที่ปัจจุบัน (`YYYY-MM-DD`)
2. **รูปแบบการแสดงผลวันที่ใน Header (ภาษาไทย + พ.ศ.)**:
   - **รายวัน (`day`)**: `10 ธันวาคม 2569`
   - **รายสัปดาห์ (`week`)**:
     - สัปดาห์ในเดือนเดียวกัน: `6 – 12 ธันวาคม 2569`
     - สัปดาห์ข้ามเดือน (ปีเดียวกัน): `29 พ.ย. – 5 ธ.ค. 2569`
     - สัปดาห์ข้ามปี: `27 ธ.ค. 2569 – 2 ม.ค. 2570`
   - **รายเดือน (`month`)**: `ธันวาคม 2569`
3. **วันเริ่มต้นสัปดาห์ (Week Start)**:
   - เริ่มต้นที่ **วันอาทิตย์ (`weekStartsOn: 0`)** ตามค่าเริ่มต้นของ Google Calendar
4. **การเปลี่ยนโหมดใน `AppointmentRangeSelector`**:
   - **คง anchor `date` เดิมไว้ใน URL** (เช่น ดูวันที่ `2026-12-10` ในโหมดรายวัน แล้วสลับเป็นสัปดาห์/เดือน ก็จะแสดงสัปดาห์/เดือนที่มีวันที่ `2026-12-10` อยู่)

---

## 2. ภาพรวมสถาปัตยกรรมและการไหลของข้อมูล (Architecture Flow)

```mermaid
flowchart LR
    URL["URL Search Params\n?mode=appointment&range=week&date=2026-12-10"] -->|"useSearch()"| Ctx["AppointmentsHeaderProvider"]
    Ctx -->|"selectedRange, anchorDate\nprevDate, nextDate, dateLabel"| Header["DashboardHeader"]
    Ctx -->|"selectedRange, setSelectedRange"| Selector["AppointmentRangeSelector"]
    Header -->|"AppButtonLink (Today / Prev / Next)"| URL
    Selector -->|"navigate({ search })"| URL
```

---

## 3. สิ่งที่ต้องปรับปรุงในโค้ดปัจจุบัน (Code Audit)

จากการตรวจสอบไฟล์ที่เกี่ยวข้อง พบจุดที่ต้องแก้ไข/เพิ่มเติมดังนี้:

1. [`appointments-header.context.tsx`](file:///d:/ravenique/vet-clinic-web/src/client/features/appointments/contexts/appointments-header.context.tsx):
   - ปัจจุบัน `DEFAULT_DATE_BY_RANGE` ใช้ string `"today"`, `"thisWeek"`, `"thisMonth"` ซึ่งไม่สามารถคำนวณเลื่อนวัน/สัปดาห์/เดือนได้
   - `setSelectedRange` ปัจจุบันเขียนทับ `date: DEFAULT_DATE_BY_RANGE[nextRange]` ทำให้ anchor `date` หายเมื่อเปลี่ยนโหมด
   - ยังไม่มี helper สำหรับคำนวณ `anchorDate`, `prevDate`, `nextDate`, `todayDate`, และ `dateLabel`
2. [`dashboard-header.tsx`](file:///d:/ravenique/vet-clinic-web/src/client/features/appointments/components/dashboard/dashboard-header.tsx):
   - บรรทัด 42-58: ปุ่ม "วันนี้ / สัปดาห์นี้ / เดือนนี้" ยังอ้างอิง `DEFAULT_DATE_BY_RANGE[selectedRange]`
   - บรรทัด 60-65: ปุ่ม `<ChevronLeft />` และ `<ChevronRight />` เป็น `<Button>` เปล่าๆ ยังไม่ได้ผูก `AppButtonLink` เพื่อเลื่อน URL `date`
   - บรรทัด 67: `<p className="text-xl">12 ธันวาคม</p>` ยังเป็นข้อความ hardcode

---

## 4. ขั้นตอนการพัฒนา (Step-by-Step Implementation)

### ขั้นตอนที่ 1: สร้าง Date Helper สำหรับ Appointments (Pure Functions)

สร้างไฟล์ `src/client/features/appointments/helpers/appointment-date.helper.ts` เพื่อแยก logic การคำนวณและจัดรูปแบบวันที่ออกมาให้ทดสอบได้ง่าย (DOM-free) โดยใช้ `date-fns` (`addDays`, `addWeeks`, `addMonths`, `startOfWeek`, `endOfWeek`, `format`, `parseISO`, `isValid`, `isSameMonth`, `isSameYear`) และ `date-fns/locale` (`th`):

- **`parseAnchorDate(dateParam?: string): Date`**: แปลง `YYYY-MM-DD` เป็น `Date` (ถ้าไม่มีหรือ invalid ให้คืน `new Date()`)
- **`formatDateParam(date: Date): string`**: แปลง `Date` กลับเป็น `YYYY-MM-DD`
- **`shiftAnchorDate(date: Date, range: AppointmentsRange, direction: -1 | 1): Date`**:
  - `day`: `addDays(date, direction)`
  - `week`: `addWeeks(date, direction)`
  - `month`: `addMonths(date, direction)`
- **`formatAppointmentHeaderDate(date: Date, range: AppointmentsRange): string`**:
  - คำนวณปี พ.ศ. (`date.getFullYear() + 543`)
  - `day`: `10 ธันวาคม 2569`
  - `week`: ใช้ `startOfWeek(date, { weekStartsOn: 0 })` และ `endOfWeek(date, { weekStartsOn: 0 })` แล้วจัดรูปแบบตามกรณีเดือนเดียวกัน / ข้ามเดือน / ข้ามปี
  - `month`: `ธันวาคม 2569`

### ขั้นตอนที่ 2: อัปเดต `appointments-header.context.tsx`

- ปรับ `appointmentsSearchSchema`:
  - `date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional()` (หรือ `.catch(undefined)` เพื่อกัน URL พังถ้าผู้ใช้พิมพ์ `date` ผิดรูปแบบ)
- ใน `AppointmentsHeaderProvider`:
  - อ่าน `date` จาก `useSearch({ from: "/_private/appointments/" })`
  - คำนวณ `anchorDate = parseAnchorDate(date)`
  - คำนวณ `todayDate = formatDateParam(new Date())`
  - คำนวณ `prevDate = formatDateParam(shiftAnchorDate(anchorDate, selectedRange, -1))`
  - คำนวณ `nextDate = formatDateParam(shiftAnchorDate(anchorDate, selectedRange, 1))`
  - คำนวณ `dateLabel = formatAppointmentHeaderDate(anchorDate, selectedRange)`
  - ปรับ `setSelectedRange`: คง `prev.date` ไว้ (ไม่ต้องเขียนทับด้วย `DEFAULT_DATE_BY_RANGE`)
  - ส่ง `todayDate`, `prevDate`, `nextDate`, `dateLabel` ผ่าน Context

### ขั้นตอนที่ 3: อัปเดต `dashboard-header.tsx`

- ดึง `todayDate`, `prevDate`, `nextDate`, `dateLabel` จาก `useAppointmentsHeaderContext()`
- **ปุ่ม วันนี้/สัปดาห์นี้/เดือนนี้ (L42-58)**:
  - เปลี่ยน `search={(prev) => ({ ...prev, date: todayDate })}`
- **ปุ่ม `<` และ `>` (L60-65)**:
  - เปลี่ยนจาก `<Button>` เป็น `<AppButtonLink to="/appointments" search={(prev) => ({ ...prev, date: prevDate })} variant="ghost" size="icon">` และเช่นเดียวกันสำหรับ `nextDate`
- **ข้อความวันที่ (L67)**:
  - เปลี่ยนจาก `<p className="text-xl">12 ธันวาคม</p>` เป็น `<p className="text-xl">{dateLabel}</p>`

---

## 5. แผนการตรวจสอบ (Verification Plan)

1. **Typecheck**: รัน `bun run typecheck` (หรือ `tsc --noEmit`) เพื่อตรวจสอบว่าไม่มี type error
2. **Manual Verification**:
   - เปิดหน้า `/appointments?mode=appointment&range=day` กด `<` / `>` แล้วสังเกต URL `date` เลื่อนทีละ 1 วัน และข้อความเปลี่ยนเป็น `9 ธันวาคม 2569` / `11 ธันวาคม 2569`
   - กดปุ่ม `วันนี้` แล้ว URL กลับมาเป็นวันที่ปัจจุบัน
   - สลับ `AppointmentRangeSelector` เป็น `สัปดาห์` -> URL `date` ยังคงเดิม, ข้อความแสดงช่วงสัปดาห์ (อาทิตย์–เสาร์), กด `<` / `>` เลื่อนทีละ 7 วัน
   - สลับ `AppointmentRangeSelector` เป็น `เดือน` -> URL `date` ยังคงเดิม, ข้อความแสดงเดือน พ.ศ., กด `<` / `>` เลื่อนทีละ 1 เดือน


---

## 6. How-To Guide: คู่มือลงมือทำทีละลำดับ (สำหรับผู้พัฒนา)

ทำตาม 3 ขั้นตอนนี้ตามลำดับครับ:

### Step 1: สร้างไฟล์ Date Helper
- **ไฟล์ใหม่**: `src/client/features/appointments/helpers/appointment-date.helper.ts`
- **สิ่งที่ต้องทำ**: สร้างฟังก์ชัน pure 4 ตัวโดยใช้ `date-fns` และ `date-fns/locale` (`th`):

```ts
import {
	addDays,
	addMonths,
	addWeeks,
	endOfWeek,
	format,
	isSameMonth,
	isSameYear,
	isValid,
	parseISO,
	startOfWeek,
} from "date-fns";
import { th } from "date-fns/locale";
import type { AppointmentsRange } from "#/client/features/appointments/contexts/appointments-header.context";

const DATE_PARAM_FORMAT = "yyyy-MM-dd";

export function parseAnchorDate(dateParam?: string): Date {
	if (!dateParam) return new Date();
	const parsed = parseISO(dateParam);
	return isValid(parsed) ? parsed : new Date();
}

export function formatDateParam(date: Date): string {
	return format(date, DATE_PARAM_FORMAT);
}

export function shiftAnchorDate(
	date: Date,
	range: AppointmentsRange,
	direction: -1 | 1,
): Date {
	if (range === "day") return addDays(date, direction);
	if (range === "week") return addWeeks(date, direction);
	return addMonths(date, direction);
}

function toBuddhistYear(date: Date): number {
	return date.getFullYear() + 543;
}

export function formatAppointmentHeaderDate(
	date: Date,
	range: AppointmentsRange,
): string {
	if (range === "day") {
		return `${format(date, "d MMMM", { locale: th })} ${toBuddhistYear(date)}`;
	}

	if (range === "month") {
		return `${format(date, "MMMM", { locale: th })} ${toBuddhistYear(date)}`;
	}

	const weekStart = startOfWeek(date, { weekStartsOn: 0 });
	const weekEnd = endOfWeek(date, { weekStartsOn: 0 });

	if (isSameMonth(weekStart, weekEnd)) {
		return `${format(weekStart, "d")} – ${format(weekEnd, "d MMMM", { locale: th })} ${toBuddhistYear(weekEnd)}`;
	}

	if (isSameYear(weekStart, weekEnd)) {
		return `${format(weekStart, "d MMM", { locale: th })} – ${format(weekEnd, "d MMM", { locale: th })} ${toBuddhistYear(weekEnd)}`;
	}

	return `${format(weekStart, "d MMM", { locale: th })} ${toBuddhistYear(weekStart)} – ${format(weekEnd, "d MMM", { locale: th })} ${toBuddhistYear(weekEnd)}`;
}
```

---

### Step 2: แก้ไข `appointments-header.context.tsx`
- **ไฟล์**: `src/client/features/appointments/contexts/appointments-header.context.tsx`
- **จุดที่ต้องแก้**:

1. **เพิ่ม import helper จาก Step 1**:
```ts
import {
	formatAppointmentHeaderDate,
	formatDateParam,
	parseAnchorDate,
	shiftAnchorDate,
} from "#/client/features/appointments/helpers/appointment-date.helper";
```

2. **บรรทัด 13-17 (`appointmentsSearchSchema`)** — ปรับ `date` ให้รองรับ `YYYY-MM-DD`:
```ts
export const appointmentsSearchSchema = z.object({
	mode: appointmentsModeSchema.optional(),
	range: appointmentRangeSchema.optional(),
	date: z
		.string()
		.regex(/^\d{4}-\d{2}-\d{2}$/)
		.optional()
		.catch(undefined),
});
```

3. **บรรทัด 19-23 (`DEFAULT_DATE_BY_RANGE`)** — ลบทิ้งทั้งหมด
4. **บรรทัด 25-31 (`AppointmentsHeaderContextValue`)** — เพิ่ม fields ใหม่:
```ts
interface AppointmentsHeaderContextValue {
	selectItems: AppointmentsSelectItem[];
	selectedMode: AppointmentsMode;
	selectedRange: AppointmentsRange;
	todayDate: string;
	prevDate: string;
	nextDate: string;
	dateLabel: string;
	setSelectedMode: (mode: AppointmentsMode) => void;
	setSelectedRange: (range: AppointmentsRange) => void;
}
```

5. **บรรทัด 56-90 (`AppointmentsHeaderProvider`)** — อ่าน `date`, คง `date` เดิมไว้ใน `setSelectedRange`, และคำนวณค่าส่งเข้า Provider:
```ts
const { mode, range, date } = useSearch({ from: "/_private/appointments/" });
// ...
const setSelectedRange = (nextRange: AppointmentsRange) => {
	navigate({
		search: (prev) => ({
			...prev,
			range: nextRange,
		}),
	});
};

const anchorDate = parseAnchorDate(date);
const todayDate = formatDateParam(new Date());
const prevDate = formatDateParam(shiftAnchorDate(anchorDate, selectedRange, -1));
const nextDate = formatDateParam(shiftAnchorDate(anchorDate, selectedRange, 1));
const dateLabel = formatAppointmentHeaderDate(anchorDate, selectedRange);
```
แล้วส่ง `todayDate`, `prevDate`, `nextDate`, `dateLabel` เข้า `value={{ ... }}` ของ `AppointmentsHeaderContext.Provider`

---

### Step 3: แก้ไข `dashboard-header.tsx`
- **ไฟล์**: `src/client/features/appointments/components/dashboard/dashboard-header.tsx`
- **จุดที่ต้องแก้**:

1. **บรรทัด 2-5** — ลบ `DEFAULT_DATE_BY_RANGE` ออกจาก import
2. **บรรทัด 21** — ดึงค่าจาก context:
```ts
const { selectedMode, selectedRange, todayDate, prevDate, nextDate, dateLabel } =
	useAppointmentsHeaderContext();
```

3. **บรรทัด 44-47 (ปุ่ม วันนี้/สัปดาห์นี้/เดือนนี้)** — เปลี่ยนเป็น `todayDate`:
```tsx
search={(prev) => ({
	...prev,
	date: todayDate,
})}
```

4. **บรรทัด 59-67 (ปุ่ม `<ChevronLeft />` / `<ChevronRight />` และข้อความวันที่)** — เปลี่ยนเป็น `AppButtonLink` และ `{dateLabel}`:
```tsx
<div className="flex items-center gap-2">
	<AppButtonLink
		to="/appointments"
		search={(prev) => ({ ...prev, date: prevDate })}
		variant="ghost"
		size="icon"
	>
		<ChevronLeft className="size-5" />
	</AppButtonLink>
	<AppButtonLink
		to="/appointments"
		search={(prev) => ({ ...prev, date: nextDate })}
		variant="ghost"
		size="icon"
	>
		<ChevronRight className="size-5" />
	</AppButtonLink>
</div>
<p className="text-xl">{dateLabel}</p>
```
