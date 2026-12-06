import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import { getTodayBangkokIsoDate } from "#/shared/schemas/owners.schema";

export const CALENDAR_START_HOUR = 8;
export const CALENDAR_END_HOUR = 21;
export const CALENDAR_START_MINUTE = CALENDAR_START_HOUR * 60;
export const CALENDAR_END_MINUTE = CALENDAR_END_HOUR * 60;
export const CALENDAR_SLOT_STEP_MINUTES = 15;
export const CALENDAR_HOUR_HEIGHT_PX = 32 * 4;
export const CALENDAR_PX_PER_MINUTE = CALENDAR_HOUR_HEIGHT_PX / 60;

const BANGKOK_OFFSET = "+07:00";

const THAI_WEEKDAY_SHORT_FORMATTER = new Intl.DateTimeFormat("th-TH", {
	weekday: "short",
	timeZone: "Asia/Bangkok",
});

const THAI_WEEKDAY_LONG_FORMATTER = new Intl.DateTimeFormat("th-TH", {
	weekday: "long",
	day: "numeric",
	month: "long",
	year: "numeric",
	timeZone: "Asia/Bangkok",
});

const THAI_MONTH_YEAR_FORMATTER = new Intl.DateTimeFormat("th-TH", {
	month: "long",
	year: "numeric",
	timeZone: "Asia/Bangkok",
});

const THAI_SHORT_MONTH_YEAR_FORMATTER = new Intl.DateTimeFormat("th-TH", {
	month: "short",
	year: "numeric",
	timeZone: "Asia/Bangkok",
});

const THAI_TIME_FORMATTER = new Intl.DateTimeFormat("th-TH", {
	hour: "2-digit",
	minute: "2-digit",
	hour12: false,
	timeZone: "Asia/Bangkok",
});

export function parseIsoDateToUtcNoon(isoDate: string): Date {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
	if (!match) {
		const fallback = getTodayBangkokIsoDate();
		return parseIsoDateToUtcNoon(fallback);
	}
	const year = Number(match[1]);
	const month = Number(match[2]);
	const day = Number(match[3]);
	return new Date(Date.UTC(year, month - 1, day, 5, 0, 0));
}

export function formatDateToIsoDate(date: Date): string {
	const parts = new Intl.DateTimeFormat("en-CA", {
		timeZone: "Asia/Bangkok",
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
	}).formatToParts(date);
	const year = parts.find((part) => part.type === "year")?.value ?? "2026";
	const month = parts.find((part) => part.type === "month")?.value ?? "01";
	const day = parts.find((part) => part.type === "day")?.value ?? "01";
	return `${year}-${month}-${day}`;
}

export function addDaysToIsoDate(isoDate: string, deltaDays: number): string {
	const base = parseIsoDateToUtcNoon(isoDate);
	base.setUTCDate(base.getUTCDate() + deltaDays);
	return formatDateToIsoDate(base);
}

export function addMonthsToIsoDate(
	isoDate: string,
	deltaMonths: number,
): string {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
	if (!match) return isoDate;
	const year = Number(match[1]);
	const monthIndex = Number(match[2]) - 1 + deltaMonths;
	const day = Number(match[3]);
	const targetMonthStart = new Date(Date.UTC(year, monthIndex, 1, 5, 0, 0));
	const lastDayOfTargetMonth = new Date(
		Date.UTC(
			targetMonthStart.getUTCFullYear(),
			targetMonthStart.getUTCMonth() + 1,
			0,
			5,
			0,
			0,
		),
	).getUTCDate();
	const clampedDay = Math.min(day, lastDayOfTargetMonth);
	return formatDateToIsoDate(
		new Date(
			Date.UTC(
				targetMonthStart.getUTCFullYear(),
				targetMonthStart.getUTCMonth(),
				clampedDay,
				5,
				0,
				0,
			),
		),
	);
}

/**
 * Returns ISO weekday 1 (Monday) through 7 (Sunday) matching `core.clinic_business_hours`.
 */
export function getIsoDayOfWeek(isoDate: string): number {
	const date = parseIsoDateToUtcNoon(isoDate);
	const bangkokDay = new Date(date.getTime() + 7 * 60 * 60 * 1000).getUTCDay();
	return bangkokDay === 0 ? 7 : bangkokDay;
}

export function getWeekStartMondayIsoDate(isoDate: string): string {
	const dow = getIsoDayOfWeek(isoDate);
	return addDaysToIsoDate(isoDate, -(dow - 1));
}

export function buildWeekDates(anchorIsoDate: string): readonly string[] {
	const monday = getWeekStartMondayIsoDate(anchorIsoDate);
	return Array.from({ length: 7 }, (_, idx) => addDaysToIsoDate(monday, idx));
}

export interface MonthCalendarCell {
	isoDate: string;
	dayOfMonth: number;
	isCurrentMonth: boolean;
}

export function buildMonthGridCells(
	anchorIsoDate: string,
): readonly MonthCalendarCell[] {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(anchorIsoDate.trim());
	const year = match ? Number(match[1]) : 2026;
	const month = match ? Number(match[2]) : 12;
	const firstOfMonth = `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-01`;
	const firstDow = getIsoDayOfWeek(firstOfMonth);
	const gridStartIso = addDaysToIsoDate(firstOfMonth, -(firstDow - 1));
	const targetMonthPrefix = `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}`;

	return Array.from({ length: 42 }, (_, idx) => {
		const isoDate = addDaysToIsoDate(gridStartIso, idx);
		return {
			isoDate,
			dayOfMonth: Number(isoDate.slice(8, 10)),
			isCurrentMonth: isoDate.startsWith(targetMonthPrefix),
		};
	});
}

export function parseHhMmToMinutes(timeStr: string): number {
	const [hStr, mStr] = timeStr.split(":");
	const hours = Number(hStr ?? 0);
	const mins = Number(mStr ?? 0);
	if (!Number.isFinite(hours) || !Number.isFinite(mins)) return 0;
	return hours * 60 + mins;
}

export function formatMinutesToHhMm(totalMinutes: number): string {
	const clamped = Math.max(0, Math.min(24 * 60 - 1, Math.round(totalMinutes)));
	const hours = Math.floor(clamped / 60);
	const mins = clamped % 60;
	return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
}

export function getBangkokMinuteOfDay(isoDateTime: string): number {
	const timestamp = Date.parse(isoDateTime);
	if (Number.isNaN(timestamp)) return CALENDAR_START_MINUTE;
	const bangkokMs = timestamp + 7 * 60 * 60 * 1000;
	const bangkokDate = new Date(bangkokMs);
	return bangkokDate.getUTCHours() * 60 + bangkokDate.getUTCMinutes();
}

export function buildBangkokIsoDateTime(
	isoDate: string,
	minuteOfDay: number,
): string {
	const hhMm = formatMinutesToHhMm(minuteOfDay);
	return `${isoDate}T${hhMm}:00${BANGKOK_OFFSET}`;
}

export function snapMinutesToSlot(
	minuteOfDay: number,
	stepMinutes = CALENDAR_SLOT_STEP_MINUTES,
): number {
	return Math.round(minuteOfDay / stepMinutes) * stepMinutes;
}

export function formatThaiLongDateHeading(isoDate: string): string {
	return THAI_WEEKDAY_LONG_FORMATTER.format(parseIsoDateToUtcNoon(isoDate));
}

export function formatThaiMonthYearHeading(isoDate: string): string {
	return THAI_MONTH_YEAR_FORMATTER.format(parseIsoDateToUtcNoon(isoDate));
}

export function formatThaiShortMonthYearHeading(isoDate: string): string {
	return THAI_SHORT_MONTH_YEAR_FORMATTER.format(parseIsoDateToUtcNoon(isoDate));
}

export function formatThaiWeekdayShort(isoDate: string): string {
	return THAI_WEEKDAY_SHORT_FORMATTER.format(parseIsoDateToUtcNoon(isoDate));
}

export function formatThaiWeekRangeHeading(anchorIsoDate: string): string {
	const weekDates = buildWeekDates(anchorIsoDate);
	const first = weekDates[0];
	const last = weekDates[6];
	if (!first || !last) return "";
	return `${formatThaiShortDate(first)} – ${formatThaiShortDate(last)}`;
}

export function formatThaiTimeRangeFromIsos(
	startIso: string,
	endIso: string,
): string {
	const start = new Date(startIso);
	const end = new Date(endIso);
	if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return "—";
	return `${THAI_TIME_FORMATTER.format(start)}–${THAI_TIME_FORMATTER.format(end)} น.`;
}

export function formatThaiTimeOnly(isoDateTime: string): string {
	const parsed = new Date(isoDateTime);
	if (Number.isNaN(parsed.getTime())) return "—";
	return `${THAI_TIME_FORMATTER.format(parsed)} น.`;
}

export function generateMockAppointmentNumber(
	appointmentDate: string,
	seq: number,
): string {
	const monthToken = appointmentDate.replaceAll("-", "").slice(0, 6);
	const letters = ["AP", "BK", "VT", "CL", "RC", "DX", "SX", "HC"] as const;
	const prefix = letters[seq % letters.length] ?? "AP";
	return `APT-${monthToken}-${prefix}${String(seq).padStart(4, "0")}`;
}

export function getCalendarHourMarks(): readonly number[] {
	const hours: number[] = [];
	for (let hour = CALENDAR_START_HOUR; hour <= CALENDAR_END_HOUR; hour++) {
		hours.push(hour);
	}
	return hours;
}

export function buildTimeSlotMinutes(
	startMinute = CALENDAR_START_MINUTE,
	endMinute = CALENDAR_END_MINUTE - 15,
	step = CALENDAR_SLOT_STEP_MINUTES,
): readonly number[] {
	const slots: number[] = [];
	for (let m = startMinute; m <= endMinute; m += step) {
		slots.push(m);
	}
	return slots;
}
