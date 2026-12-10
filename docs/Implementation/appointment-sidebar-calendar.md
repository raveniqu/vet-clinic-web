# แผนและคู่มือพัฒนา: Appointment Sidebar Mini Calendar

เอกสารนี้สรุปแนวทางและขั้นตอนการย้าย Mini Month Calendar จาก `appointments-old/components/calendar/calendar-mobile-view.tsx` มาสร้างใหม่ใน `src/client/features/appointments/components/appointment/sidebar/appointment-calendar.tsx` โดยอ้างอิงตามสถาปัตยกรรม Zero-Props + Component Hook ของโปรเจกต์

---

## 1. สรุปผลการตัดสินใจ (Design Decisions)

1. **ขอบเขต UI**: เอาเฉพาะ **Mini Month Calendar** (หัวเดือน พ.ศ. + ปุ่ม `<` `>` + หัวตารางวัน อา.–ส. + ตารางวันที่กดเลือกได้) ไม่ต้องเอาตัวกรองสัตวแพทย์ (`<Select>`) มาด้วย
2. **พฤติกรรมปุ่ม `<` / `>` (Browse Month)**: ใช้ **local state (`displayMonth`)** เพื่อเลื่อนดูเดือนอื่นใน Mini Calendar ได้อิสระแบบ Google Calendar โดยยังไม่เปลี่ยน URL จนกว่าจะกดเลือกวันที่ (และถ้า URL `date` เปลี่ยนจาก Header ด้านบน ให้ sync `displayMonth` ตามด้วย)
3. **การกดเลือกวันที่**: กดที่ตัวเลขวันที่แล้วอัปเดต URL `?date=YYYY-MM-DD` ผ่าน TanStack Router (`AppButtonLink` หรือ `navigate`)
4. **ข้อมูลนัดหมาย**: รอบนี้ทำเฉพาะระบบปฏิทิน + การซิงค์ URL `date` ก่อน (ยังไม่ต้องดึงข้อมูลจุดนัดหมาย/วันปิดคลินิก)

---

## 2. ขั้นตอนการพัฒนา (How-To Guide)

### Step 1: สร้าง Component Hook `use-appointment-calendar.ts`
- **ไฟล์ใหม่**: `src/client/features/appointments/hooks/use-appointment-calendar.ts`
- **สิ่งที่ต้องทำ**: สร้าง hook สำหรับคำนวณตารางวันของเดือน (`42` ช่อง หรือ `35` ช่องตามสัปดาห์เริ่มต้นวันอาทิตย์), จัดการ `displayMonth` (local state), และซิงค์กับ `date` จาก URL:

```ts
import { useNavigate, useSearch } from "@tanstack/react-router";
import {
	addMonths,
	eachDayOfInterval,
	endOfMonth,
	endOfWeek,
	format,
	isSameDay,
	isSameMonth,
	startOfMonth,
	startOfWeek,
	subMonths,
} from "date-fns";
import { th } from "date-fns/locale";
import { useEffect, useMemo, useState } from "react";
import {
	formatDateParam,
	parseAnchorDate,
} from "#/client/features/appointments/helpers/appointment-date.helper";

const WEEKDAY_LABELS = ["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"];

export function useAppointmentCalendar() {
	const { date } = useSearch({ from: "/_private/appointments/" });
	const navigate = useNavigate({ from: "/appointments/" });

	const selectedDate = useMemo(() => parseAnchorDate(date), [date]);
	const today = useMemo(() => new Date(), []);

	const [displayMonth, setDisplayMonth] = useState<Date>(() =>
		startOfMonth(selectedDate),
	);

	// ซิงค์ displayMonth เมื่อ URL date เปลี่ยนจาก Header ด้านบน
	useEffect(() => {
		setDisplayMonth(startOfMonth(selectedDate));
	}, [selectedDate]);

	const monthYearHeading = useMemo(() => {
		const buddhistYear = displayMonth.getFullYear() + 543;
		return `${format(displayMonth, "MMMM", { locale: th })} ${buddhistYear}`;
	}, [displayMonth]);

	const calendarDays = useMemo(() => {
		const monthStart = startOfMonth(displayMonth);
		const monthEnd = endOfMonth(displayMonth);
		const gridStart = startOfWeek(monthStart, { weekStartsOn: 0 });
		const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });

		return eachDayOfInterval({ start: gridStart, end: gridEnd }).map((day) => ({
			date: day,
			dateParam: formatDateParam(day),
			dayNumber: format(day, "d"),
			isCurrentMonth: isSameMonth(day, displayMonth),
			isSelected: isSameDay(day, selectedDate),
			isToday: isSameDay(day, today),
		}));
	}, [displayMonth, selectedDate, today]);

	const handlePreviousMonth = () => {
		setDisplayMonth((prev) => startOfMonth(subMonths(prev, 1)));
	};

	const handleNextMonth = () => {
		setDisplayMonth((prev) => startOfMonth(addMonths(prev, 1)));
	};

	const handleSelectDate = (dateParam: string) => {
		navigate({
			search: (prev) => ({
				...prev,
				date: dateParam,
			}),
		});
	};

	return {
		weekdayLabels: WEEKDAY_LABELS,
		monthYearHeading,
		calendarDays,
		handlePreviousMonth,
		handleNextMonth,
		handleSelectDate,
	};
}
```

---

### Step 2: เขียน `appointment-calendar.tsx` (Zero-Props UI)
- **ไฟล์**: `src/client/features/appointments/components/appointment/sidebar/appointment-calendar.tsx`
- **จุดที่ต้องแก้**: แทนที่โค้ดเดิมทั้งหมดด้วย UI ที่เรียก `useAppointmentCalendar()` โดยตรง (ใช้ `Card`, `CardContent`, `Button` ตามกฎ `CLI-15` ไม่ใส่ `border-*` เอง):

```tsx
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useAppointmentCalendar } from "#/client/features/appointments/hooks/use-appointment-calendar";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Card, CardContent } from "#/client/shared/shadcn/components/ui/card";
import { cn } from "#/client/shared/shadcn/lib/utils";

export function AppointmentCalendar() {
	const {
		weekdayLabels,
		monthYearHeading,
		calendarDays,
		handlePreviousMonth,
		handleNextMonth,
		handleSelectDate,
	} = useAppointmentCalendar();

	return (
		<Card className="w-full">
			<CardContent className="flex flex-col gap-3 p-4">
				{/* Header: เดือน พ.ศ. + ปุ่ม < > */}
				<div className="flex items-center justify-between gap-2">
					<h2 className="truncate text-sm font-semibold text-foreground">
						{monthYearHeading}
					</h2>
					<div className="flex items-center gap-1">
						<Button
							type="button"
							variant="ghost"
							size="icon-xs"
							aria-label="เดือนก่อนหน้า"
							onClick={handlePreviousMonth}
						>
							<ChevronLeft aria-hidden="true" />
						</Button>
						<Button
							type="button"
							variant="ghost"
							size="icon-xs"
							aria-label="เดือนถัดไป"
							onClick={handleNextMonth}
						>
							<ChevronRight aria-hidden="true" />
						</Button>
					</div>
				</div>

				{/* Weekday Headers */}
				<div className="grid grid-cols-7 gap-1 text-center">
					{weekdayLabels.map((label) => (
						<span
							key={label}
							className="text-xs font-medium text-muted-foreground"
						>
							{label}
						</span>
					))}
				</div>

				{/* Calendar Grid */}
				<div className="grid grid-cols-7 gap-1">
					{calendarDays.map((day) => (
						<Button
							key={day.dateParam}
							type="button"
							size="icon-xs"
							variant={
								day.isSelected
									? "default"
									: day.isToday
										? "secondary"
										: "ghost"
							}
							className={cn(
								"w-full text-xs",
								!day.isCurrentMonth &&
									!day.isSelected &&
									"text-muted-foreground/50",
							)}
							onClick={() => handleSelectDate(day.dateParam)}
						>
							{day.dayNumber}
						</Button>
					))}
				</div>
			</CardContent>
		</Card>
	);
}
```

---

### Step 3: ตรวจสอบการแสดงผล
1. กด `<` / `>` ใน Sidebar Mini Calendar -> เดือนที่แสดงใน Sidebar เปลี่ยนตาม แต่ URL `date` ยังไม่เปลี่ยน
2. กดที่ตัวเลขวันที่ -> URL `?date=YYYY-MM-DD` เปลี่ยนทันที และ Header ด้านบน (`dateLabel`) อัปเดตตามอัตโนมัติ
3. กด `<` / `>` หรือปุ่ม "วันนี้" ที่ Header ด้านบน -> Sidebar Mini Calendar ไฮไลต์วันที่และสลับเดือนตาม URL `date` อัตโนมัติ
