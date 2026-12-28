import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";

const BANGKOK_OFFSET = "+07:00";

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

/**
 * Returns ISO weekday 1 (Monday) through 7 (Sunday) matching `core.clinic_business_hours`.
 */
export function getIsoDayOfWeek(isoDate: string): number {
	const date = parseIsoDateToUtcNoon(isoDate);
	const bangkokDay = new Date(date.getTime() + 7 * 60 * 60 * 1000).getUTCDay();
	return bangkokDay === 0 ? 7 : bangkokDay;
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
	if (Number.isNaN(timestamp)) return 8 * 60;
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

export function formatThaiShortTime(isoDateTime: string | null): string {
	if (!isoDateTime) return "—";
	const parsed = new Date(isoDateTime);
	if (Number.isNaN(parsed.getTime())) return "—";
	return THAI_TIME_FORMATTER.format(parsed);
}

export function formatThaiTimeLabel(isoDateTime: string | null): string {
	const formatted = formatThaiShortTime(isoDateTime);
	return formatted === "—" ? "—" : `${formatted} น.`;
}

export function formatThaiTimeRange(startIso: string, endIso: string): string {
	const start = formatThaiShortTime(startIso);
	const end = formatThaiShortTime(endIso);
	if (start === "—" || end === "—") return "—";
	return `${start}–${end} น.`;
}

export function formatThaiDateTimeLabel(isoDateTime: string | null): string {
	if (!isoDateTime) return "—";
	const datePart = formatThaiShortDate(isoDateTime, "—");
	const timePart = formatThaiTimeLabel(isoDateTime);
	if (datePart === "—" || timePart === "—") return "—";
	return `${datePart} · ${timePart}`;
}
