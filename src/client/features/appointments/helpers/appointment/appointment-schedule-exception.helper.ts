import { getScheduleExceptionTypeLabel } from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import type {
	ScheduleExceptionDateScope,
	ScheduleExceptionFilterIntent,
	ScheduleExceptionIntent,
} from "#/client/features/appointments/models/appointment/appointment-schedule-exception.model";
import { formatMinutesToHhMm } from "#/client/shared/helpers/bangkok-time.helper";
import type { ScheduleExceptionTypeDto } from "#/shared/schemas/appointments/appointment-enums.schema";

export const SCHEDULE_EXCEPTION_BLOCK_TYPES: readonly ScheduleExceptionTypeDto[] =
	["SURGERY_BLOCK", "EMERGENCY_BUFFER", "BREAK", "NO_BOOKING_SLOT"] as const;

export interface ScheduleExceptionIntentMeta {
	readonly intent: ScheduleExceptionIntent;
	readonly label: string;
	readonly shortLabel: string;
	readonly description: string;
}

export const SCHEDULE_EXCEPTION_INTENT_META_MAP: Record<
	ScheduleExceptionIntent,
	ScheduleExceptionIntentMeta
> = {
	BLOCK: {
		intent: "BLOCK",
		label: "กันเวลา / งดรับนัด",
		shortLabel: "กันเวลา / งดรับนัด",
		description:
			"จำกัดไม่ให้นัดหมายทั่วไปเข้ามาในช่วงเวลาของสัตวแพทย์ เช่น ผ่าตัด พัก หรือประชุม",
	},
	EXTRA_OPEN: {
		intent: "EXTRA_OPEN",
		label: "เปิดรับนัดเพิ่มพิเศษ",
		shortLabel: "เปิดรับนัดพิเศษ",
		description:
			"เปิดช่องรับนัดหมายเพิ่มเติมในช่วงที่สัตวแพทย์ไม่ได้เข้าเวรปกติ (ภายในเวลาทำการคลินิก)",
	},
};

export const SCHEDULE_EXCEPTION_INTENT_OPTIONS: readonly ScheduleExceptionIntentMeta[] =
	[
		SCHEDULE_EXCEPTION_INTENT_META_MAP.BLOCK,
		SCHEDULE_EXCEPTION_INTENT_META_MAP.EXTRA_OPEN,
	] as const;

export interface ScheduleExceptionTypeMeta {
	readonly type: ScheduleExceptionTypeDto;
	readonly intent: ScheduleExceptionIntent;
	readonly label: string;
	readonly shortSummary: string;
	readonly badgeTone: "warning" | "info" | "ghost";
}

export const SCHEDULE_EXCEPTION_TYPE_META_MAP: Record<
	ScheduleExceptionTypeDto,
	ScheduleExceptionTypeMeta
> = {
	SURGERY_BLOCK: {
		type: "SURGERY_BLOCK",
		intent: "BLOCK",
		label: getScheduleExceptionTypeLabel("SURGERY_BLOCK"),
		shortSummary: "กันนัดตรวจทั่วไป แต่ยังเปิดให้จองนัดประเภทผ่าตัดและทันตกรรมได้",
		badgeTone: "warning",
	},
	EMERGENCY_BUFFER: {
		type: "EMERGENCY_BUFFER",
		intent: "BLOCK",
		label: getScheduleExceptionTypeLabel("EMERGENCY_BUFFER"),
		shortSummary: "สำรองช่วงเวลาไว้รับเคสฉุกเฉิน งดรับนัดล่วงหน้าทุกประเภท",
		badgeTone: "warning",
	},
	BREAK: {
		type: "BREAK",
		intent: "BLOCK",
		label: getScheduleExceptionTypeLabel("BREAK"),
		shortSummary: "ช่วงพักของสัตวแพทย์ งดรับนัดหมายทุกประเภท",
		badgeTone: "ghost",
	},
	NO_BOOKING_SLOT: {
		type: "NO_BOOKING_SLOT",
		intent: "BLOCK",
		label: getScheduleExceptionTypeLabel("NO_BOOKING_SLOT"),
		shortSummary: "งดรับนัดชั่วคราว (เช่น ประชุม อบรม งานเอกสาร) ทุกประเภท",
		badgeTone: "ghost",
	},
	EXTRA_OPEN_SLOT: {
		type: "EXTRA_OPEN_SLOT",
		intent: "EXTRA_OPEN",
		label: getScheduleExceptionTypeLabel("EXTRA_OPEN_SLOT"),
		shortSummary:
			"เปิดรับนัดเพิ่มนอกเวลาเวรปกติ (ต้องอยู่ภายในเวลาทำการคลินิกและไม่ตรงวันลา)",
		badgeTone: "info",
	},
};

export function resolveScheduleExceptionIntent(
	exceptionType: ScheduleExceptionTypeDto,
): ScheduleExceptionIntent {
	return SCHEDULE_EXCEPTION_TYPE_META_MAP[exceptionType].intent;
}

export function getScheduleExceptionTypesForIntent(
	intent: ScheduleExceptionIntent,
): readonly ScheduleExceptionTypeDto[] {
	return intent === "EXTRA_OPEN"
		? ["EXTRA_OPEN_SLOT"]
		: SCHEDULE_EXCEPTION_BLOCK_TYPES;
}

export const SCHEDULE_EXCEPTION_DURATION_PRESETS = [
	{ label: "+30 นาที", minutes: 30 },
	{ label: "+1 ชม.", minutes: 60 },
	{ label: "+2 ชม.", minutes: 120 },
] as const;

export const SCHEDULE_EXCEPTION_LUNCH_PRESET = {
	label: "พักเที่ยง 12:00–13:00",
	startMinute: 12 * 60,
	endMinute: 13 * 60,
	exceptionType: "BREAK" as const,
};

export function formatIntervalRangesSummary(
	intervals: readonly {
		readonly startMinute: number;
		readonly endMinute: number;
	}[],
	emptyLabel: string,
): string {
	if (intervals.length === 0) return emptyLabel;
	return intervals
		.map(
			(item) =>
				`${formatMinutesToHhMm(item.startMinute)}–${formatMinutesToHhMm(item.endMinute)} น.`,
		)
		.join(", ");
}

export function formatDurationMinutesLabel(minutes: number): string {
	if (minutes <= 0) return "0 นาที";
	const hours = Math.floor(minutes / 60);
	const mins = minutes % 60;
	if (hours > 0 && mins > 0) return `${hours} ชม. ${mins} นาที`;
	if (hours > 0) return `${hours} ชม.`;
	return `${mins} นาที`;
}

export interface ScheduleExceptionListFilterCriteria {
	readonly dateScope: ScheduleExceptionDateScope;
	readonly selectedDateParam: string;
	readonly vetFilter: "ALL" | number;
	readonly intentFilter: ScheduleExceptionFilterIntent;
}

export function matchesScheduleExceptionListFilters(
	item: {
		readonly exceptionDate: string;
		readonly veterinarianId: number;
		readonly exceptionType: ScheduleExceptionTypeDto;
	},
	filters: ScheduleExceptionListFilterCriteria,
): boolean {
	if (
		filters.dateScope === "selectedDate" &&
		item.exceptionDate !== filters.selectedDateParam
	) {
		return false;
	}
	if (
		filters.vetFilter !== "ALL" &&
		item.veterinarianId !== filters.vetFilter
	) {
		return false;
	}
	if (
		filters.intentFilter !== "ALL" &&
		resolveScheduleExceptionIntent(item.exceptionType) !== filters.intentFilter
	) {
		return false;
	}
	return true;
}
