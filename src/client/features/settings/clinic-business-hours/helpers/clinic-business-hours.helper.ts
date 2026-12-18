import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";
import type {
	ClinicClosureRecurrenceRuleDto,
	ClosureListFilterDto,
} from "#/shared/schemas/core/core-enums.schema";
import {
	CLINIC_BUSINESS_TIME_PATTERN,
	CLINIC_CLOSURE_NAME_MAX_LENGTH,
	CLINIC_CLOSURE_REASON_MAX_LENGTH,
} from "#/shared/schemas/core/core-enums.schema";
import type { CreateClinicClosureInput } from "#/shared/schemas/core/core-inputs.schema";
import type {
	ClinicBusinessHourDto,
	ClinicClosureDto,
} from "#/shared/schemas/core/core-responses.schema";
import type {
	ClosureFormFieldErrors,
	ClosureFormValues,
} from "../models/clinic-business-hours.model";
import { CLINIC_WEEKDAY_DISPLAY_ORDER } from "../models/clinic-business-hours.model";

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const THAI_MONTH_DAY_FORMATTER = new Intl.DateTimeFormat("th-TH", {
	day: "numeric",
	month: "short",
});

export function isoDateToCalendarDate(isoDate: string): Date | undefined {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
	if (!match) return undefined;
	const year = Number(match[1]);
	const month = Number(match[2]);
	const day = Number(match[3]);
	const date = new Date(year, month - 1, day);
	return Number.isNaN(date.getTime()) ? undefined : date;
}

export function calendarDateToIsoDate(date: Date): string {
	const year = String(date.getFullYear()).padStart(4, "0");
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");
	return `${year}-${month}-${day}`;
}

export function clampEndDateToStartDate(
	startDateIso: string,
	endDateIso: string,
): string {
	return endDateIso.localeCompare(startDateIso) < 0 ? startDateIso : endDateIso;
}

export function sortBusinessHoursForDisplay(
	hours: readonly ClinicBusinessHourDto[],
): readonly ClinicBusinessHourDto[] {
	const orderIndex = new Map<number, number>(
		CLINIC_WEEKDAY_DISPLAY_ORDER.map((day, idx) => [day, idx]),
	);

	return [...hours]
		.filter((item) => item.sessionNumber === 1)
		.sort((a, b) => {
			const rankA = orderIndex.get(a.dayOfWeek) ?? 99;
			const rankB = orderIndex.get(b.dayOfWeek) ?? 99;
			return rankA - rankB;
		});
}

export function createInitialClosureFormValues(
	todayIso = getTodayBangkokIsoDate(),
): ClosureFormValues {
	return {
		closureType: "PUBLIC_HOLIDAY",
		closureName: "",
		closureReason: "",
		startDate: todayIso,
		endDate: todayIso,
		frequencyMode: "ONCE",
		isAllDay: true,
		startTime: "09:00",
		endTime: "12:00",
	};
}

export function mapClosureDtoToFormValues(
	closure: ClinicClosureDto,
): ClosureFormValues {
	const startDate = closure.startAt.slice(0, 10);
	const endDate = closure.endAt.slice(0, 10);
	const startTime = closure.startAt.slice(11, 16);
	const endTime = closure.endAt.slice(11, 16);
	const isAllDay =
		startTime === "00:00" && (endTime === "23:59" || endTime === "23:45");

	return {
		closureType: closure.closureType,
		closureName: closure.closureName,
		closureReason: closure.closureReason ?? "",
		startDate,
		endDate,
		frequencyMode: closure.isRecurring ? "YEARLY" : "ONCE",
		isAllDay,
		startTime: isAllDay ? "09:00" : startTime,
		endTime: isAllDay ? "12:00" : endTime,
	};
}

function countInclusiveDateSpanDays(
	startDateIso: string,
	endDateIso: string,
): number {
	const startMs = Date.parse(`${startDateIso}T00:00:00Z`);
	const endMs = Date.parse(`${endDateIso}T00:00:00Z`);
	if (Number.isNaN(startMs) || Number.isNaN(endMs)) return 0;
	return Math.round((endMs - startMs) / 86_400_000) + 1;
}

function formatYearlyDayRangeLabel(
	startDateIso: string,
	endDateIso: string,
): string | null {
	const startObj = isoDateToCalendarDate(startDateIso);
	const endObj = isoDateToCalendarDate(endDateIso);
	if (!startObj || !endObj) return null;

	if (startDateIso === endDateIso) {
		return `ทุกวันที่ ${THAI_MONTH_DAY_FORMATTER.format(startObj)} ของทุกปี`;
	}
	if (startDateIso.slice(0, 7) === endDateIso.slice(0, 7)) {
		return `ทุกวันที่ ${startObj.getDate()}–${THAI_MONTH_DAY_FORMATTER.format(endObj)} ของทุกปี`;
	}
	return `ทุกวันที่ ${THAI_MONTH_DAY_FORMATTER.format(startObj)} – ${THAI_MONTH_DAY_FORMATTER.format(endObj)} ของทุกปี`;
}

export function buildYearlyRecurrenceRule(
	startDateIso: string,
	endDateIso: string,
): ClinicClosureRecurrenceRuleDto {
	if (endDateIso < startDateIso) {
		throw new Error("วันที่สิ้นสุดต้องไม่น้อยกว่าวันที่เริ่มต้น");
	}

	if (startDateIso.slice(0, 7) === endDateIso.slice(0, 7)) {
		const [, startMonthStr, startDayStr] = startDateIso.split("-");
		const [, , endDayStr] = endDateIso.split("-");
		const month = Number(startMonthStr);
		const startDay = Number(startDayStr);
		const endDay = Number(endDayStr);

		const days: number[] = [];
		for (let day = startDay; day <= endDay; day += 1) {
			days.push(day);
		}

		return {
			freq: "YEARLY",
			interval: 1,
			bymonth: [month],
			bymonthday: days,
			until: null,
		};
	}

	return {
		freq: "YEARLY",
		interval: 1,
		until: null,
	};
}

export function describeYearlyPreview(
	values: ClosureFormValues,
): string | null {
	if (values.frequencyMode !== "YEARLY") return null;
	if (
		!ISO_DATE_PATTERN.test(values.startDate) ||
		!ISO_DATE_PATTERN.test(values.endDate)
	) {
		return null;
	}
	if (values.endDate < values.startDate) {
		return null;
	}
	if (countInclusiveDateSpanDays(values.startDate, values.endDate) >= 365) {
		return "ช่วงวันหยุดซ้ำทุกปีต้องมีความยาวน้อยกว่า 365 วัน";
	}
	const rangeLabel = formatYearlyDayRangeLabel(
		values.startDate,
		values.endDate,
	);
	if (!rangeLabel) return null;

	const timeLabel = values.isAllDay
		? "ทั้งวัน"
		: `เวลา ${values.startTime}–${values.endTime} น.`;

	return `ระบบจะทำซ้ำ${rangeLabel}อัตโนมัติ (${timeLabel})`;
}

export function validateClosureFormValues(values: ClosureFormValues): {
	readonly isValid: boolean;
	readonly errors: ClosureFormFieldErrors;
	readonly summaryError: string | null;
} {
	const errors: ClosureFormFieldErrors = {};
	const trimmedName = values.closureName.trim();

	if (trimmedName.length === 0) {
		errors.closureName = "กรุณาระบุชื่อวันหยุด";
	} else if (trimmedName.length > CLINIC_CLOSURE_NAME_MAX_LENGTH) {
		errors.closureName = `ชื่อวันหยุดต้องไม่เกิน ${CLINIC_CLOSURE_NAME_MAX_LENGTH} ตัวอักษร`;
	}

	if (values.closureReason.trim().length > CLINIC_CLOSURE_REASON_MAX_LENGTH) {
		errors.closureReason = `หมายเหตุต้องไม่เกิน ${CLINIC_CLOSURE_REASON_MAX_LENGTH} ตัวอักษร`;
	}

	if (!ISO_DATE_PATTERN.test(values.startDate)) {
		errors.startDate = "กรุณาเลือกวันที่เริ่มต้น";
	}
	if (!ISO_DATE_PATTERN.test(values.endDate)) {
		errors.endDate = "กรุณาเลือกวันที่สิ้นสุด";
	} else if (
		ISO_DATE_PATTERN.test(values.startDate) &&
		values.endDate < values.startDate
	) {
		errors.endDate = "วันที่สิ้นสุดต้องไม่น้อยกว่าวันที่เริ่มต้น";
	}

	if (
		values.frequencyMode === "YEARLY" &&
		ISO_DATE_PATTERN.test(values.startDate) &&
		ISO_DATE_PATTERN.test(values.endDate) &&
		values.endDate >= values.startDate &&
		countInclusiveDateSpanDays(values.startDate, values.endDate) >= 365
	) {
		errors.endDate = "ช่วงวันหยุดซ้ำทุกปีต้องมีความยาวน้อยกว่า 365 วัน";
	}

	if (!values.isAllDay) {
		if (!CLINIC_BUSINESS_TIME_PATTERN.test(values.startTime)) {
			errors.startTime = "กรุณาเลือกเวลาเริ่มต้น";
		}
		if (!CLINIC_BUSINESS_TIME_PATTERN.test(values.endTime)) {
			errors.endTime = "กรุณาเลือกเวลาสิ้นสุด";
		} else if (
			values.startDate === values.endDate &&
			values.endTime <= values.startTime
		) {
			errors.endTime = "เวลาสิ้นสุดต้องมากกว่าเวลาเริ่มต้น";
		}
	}

	const firstError = Object.values(errors)[0] ?? null;
	return {
		isValid: firstError === null,
		errors,
		summaryError: firstError,
	};
}

export function mapClosureFormValuesToPayload(
	values: ClosureFormValues,
): CreateClinicClosureInput {
	const startTime = values.isAllDay ? "00:00" : values.startTime;
	const endTime = values.isAllDay ? "23:59" : values.endTime;
	const isRecurring = values.frequencyMode === "YEARLY";

	return {
		closureType: values.closureType,
		closureName: values.closureName.trim(),
		closureReason: values.closureReason.trim() || null,
		startAt: `${values.startDate}T${startTime}:00+07:00`,
		endAt: `${values.endDate}T${endTime}:00+07:00`,
		isRecurring,
		recurrenceRule: isRecurring
			? buildYearlyRecurrenceRule(values.startDate, values.endDate)
			: null,
	};
}

export function describeClosureSchedule(closure: ClinicClosureDto): string {
	const startDate = closure.startAt.slice(0, 10);
	const endDate = closure.endAt.slice(0, 10);
	const startTime = closure.startAt.slice(11, 16);
	const endTime = closure.endAt.slice(11, 16);
	const isAllDay =
		startTime === "00:00" && (endTime === "23:59" || endTime === "23:45");

	const timeSuffix = isAllDay ? "ตลอดทั้งวัน" : `เวลา ${startTime}–${endTime} น.`;

	if (closure.isRecurring && closure.recurrenceRule?.freq === "YEARLY") {
		const yearlyLabel = formatYearlyDayRangeLabel(startDate, endDate);
		if (yearlyLabel) {
			return `${yearlyLabel} (${timeSuffix})`;
		}
	}

	if (startDate === endDate) {
		return `${formatThaiShortDate(startDate)} (${timeSuffix})`;
	}
	return `${formatThaiShortDate(startDate)} – ${formatThaiShortDate(endDate)} (${timeSuffix})`;
}

export function filterAndSortClosures(
	closures: readonly ClinicClosureDto[],
	filter: ClosureListFilterDto,
): readonly ClinicClosureDto[] {
	const statusRank: Readonly<Record<ClinicClosureDto["status"], number>> = {
		ACTIVE: 0,
		SCHEDULED: 1,
		COMPLETED: 2,
		CANCELLED: 3,
	};

	return closures
		.filter((item) => {
			if (filter === "ALL") return true;
			return item.status === "ACTIVE" || item.status === "SCHEDULED";
		})
		.sort((a, b) => {
			if (statusRank[a.status] !== statusRank[b.status]) {
				return statusRank[a.status] - statusRank[b.status];
			}
			return Date.parse(a.startAt) - Date.parse(b.startAt);
		});
}
