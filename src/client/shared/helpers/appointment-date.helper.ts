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
import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";
import type { AppointmentsRange } from "#/shared/schemas/appointments/appointment-enums.schema";

const DATE_PARAM_FORMAT = "yyyy-MM-dd";

export function parseAnchorDate(dateParam?: string): Date {
	if (dateParam) {
		const parsed = parseISO(dateParam);
		if (isValid(parsed)) return parsed;
	}
	return parseISO(getTodayBangkokIsoDate());
}

export function formatDateParam(date: Date): string {
	return format(date, DATE_PARAM_FORMAT);
}

export function formatFullThaiDate(dateOrParam: Date | string): string {
	const date =
		typeof dateOrParam === "string"
			? parseAnchorDate(dateOrParam)
			: dateOrParam;
	return `${format(date, "วันEEEEที่ d MMMM", { locale: th })} ${date.getFullYear() + 543}`;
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
