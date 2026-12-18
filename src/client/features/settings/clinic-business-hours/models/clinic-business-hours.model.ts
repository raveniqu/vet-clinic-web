import type {
	ClinicClosureStatusDto,
	ClinicClosureTypeDto,
	ClosureFrequencyModeDto,
	ClosureListFilterDto,
} from "#/shared/schemas/core/core-enums.schema";

export type ClinicBusinessHoursTab = "business-hours" | "business-closures";

export const CLINIC_WEEKDAY_DISPLAY_ORDER = [7, 1, 2, 3, 4, 5, 6] as const;

export const WEEKDAY_THAI_LABELS: Readonly<Record<number, string>> = {
	1: "วันจันทร์",
	2: "วันอังคาร",
	3: "วันพุธ",
	4: "วันพฤหัสบดี",
	5: "วันศุกร์",
	6: "วันเสาร์",
	7: "วันอาทิตย์",
};

export interface SelectOptionItem<TValue extends string = string> {
	readonly value: TValue;
	readonly label: string;
}

export const BUSINESS_HOUR_TIME_ITEMS: readonly SelectOptionItem[] = Array.from(
	{ length: 24 * 4 },
	(_, index) => {
		const hour = String(Math.floor(index / 4)).padStart(2, "0");
		const minute = String((index % 4) * 15).padStart(2, "0");
		const value = `${hour}:${minute}`;
		return { value, label: value };
	},
);

export const CLOSURE_TYPE_LABELS: Readonly<
	Record<ClinicClosureTypeDto, string>
> = {
	PUBLIC_HOLIDAY: "วันหยุดนักขัตฤกษ์",
	ANNUAL_HOLIDAY: "วันหยุดประจำปี",
	MAINTENANCE: "ปิดปรับปรุง",
	EMERGENCY: "ปิดฉุกเฉิน",
	SPECIAL_CLOSURE: "ปิดกรณีพิเศษ",
};

export const CLOSURE_TYPE_OPTIONS: readonly SelectOptionItem<ClinicClosureTypeDto>[] =
	[
		{ value: "PUBLIC_HOLIDAY", label: CLOSURE_TYPE_LABELS.PUBLIC_HOLIDAY },
		{ value: "ANNUAL_HOLIDAY", label: CLOSURE_TYPE_LABELS.ANNUAL_HOLIDAY },
		{ value: "MAINTENANCE", label: CLOSURE_TYPE_LABELS.MAINTENANCE },
		{ value: "EMERGENCY", label: CLOSURE_TYPE_LABELS.EMERGENCY },
		{ value: "SPECIAL_CLOSURE", label: CLOSURE_TYPE_LABELS.SPECIAL_CLOSURE },
	];

export const CLOSURE_STATUS_LABELS: Readonly<
	Record<ClinicClosureStatusDto, string>
> = {
	SCHEDULED: "กำหนดการล่วงหน้า",
	ACTIVE: "กำลังปิดทำการ",
	COMPLETED: "สิ้นสุดแล้ว",
	CANCELLED: "ยกเลิกแล้ว",
};

export const CLOSURE_FREQUENCY_OPTIONS: readonly SelectOptionItem<ClosureFrequencyModeDto>[] =
	[
		{ value: "ONCE", label: "ครั้งเดียว (ไม่ทำซ้ำ)" },
		{ value: "YEARLY", label: "ซ้ำทุกปี" },
	];

export const CLOSURE_LIST_FILTER_OPTIONS: readonly SelectOptionItem<ClosureListFilterDto>[] =
	[
		{ value: "ACTIVE_ONLY", label: "ที่มีผล / กำหนดการล่วงหน้า" },
		{ value: "ALL", label: "ทั้งหมด" },
	];

export type ClosureFormValues = {
	closureType: ClinicClosureTypeDto;
	closureName: string;
	closureReason: string;
	startDate: string;
	endDate: string;
	frequencyMode: ClosureFrequencyModeDto;
	isAllDay: boolean;
	startTime: string;
	endTime: string;
};

export type ClosureFormFieldErrors = Partial<
	Record<keyof ClosureFormValues, string>
>;
