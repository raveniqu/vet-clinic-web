import type {
	AppointmentItemDto,
	AppointmentPetStatusDto,
	AppointmentPetTemperamentDto,
	AppointmentTypeDto,
	BookingStatusDto,
	ConfirmationStatusDto,
} from "#/shared/schemas/appointments-old.schema";

import type { CoreSpeciesGroupDto } from "#/shared/schemas/core/core-enums.schema";

export type AppointmentsTab = "today" | "calendar";
export type CalendarMode = "day" | "week" | "month";
export type CalendarVetKey = number | "UNASSIGNED";
export type MobileVetFilterKey = "ALL" | CalendarVetKey;

export type ListDatePreset =
	| "TODAY"
	| "NEXT_7_DAYS"
	| "NEXT_30_DAYS"
	| "ALL"
	| "CUSTOM";

export type AppointmentListQuickFilterKey =
	| "PENDING_CONFIRMATION"
	| "CONFIRMED"
	| "ACTIVE_TODAY"
	| "NEEDS_FOLLOW_UP_CALL"
	| "SURGERY_OR_DENTAL"
	| "SHOW_INACTIVE";

export type AppointmentColumnKey =
	| "schedule"
	| "patient"
	| "typeAndServices"
	| "veterinarian"
	| "confirmation"
	| "status";

export type StaffRolePreview =
	| "RECEPTIONIST"
	| "VETERINARIAN"
	| "VET_ASSISTANT"
	| "CLINIC_OWNER";

export interface AppointmentOwnerDirectoryRecord {
	ownerId: number;
	ownerCode: string;
	displayName: string;
	phoneNumber: string;
	lineId: string | null;
	email: string | null;
	appointmentConsent: boolean;
}

export interface AppointmentPetDirectoryRecord {
	petId: number;
	petCode: string;
	ownerId: number;
	petName: string;
	speciesName: string;
	speciesGroup: CoreSpeciesGroupDto;
	breedName: string;
	ageLabel: string;
	status: AppointmentPetStatusDto;
	temperament: AppointmentPetTemperamentDto;
}

export interface CalendarDragTarget {
	appointmentDate: string;
	veterinarianId: number | null;
	startMinuteOfDay: number;
	endMinuteOfDay: number;
}

export interface PendingRescheduleDraft {
	appointment: AppointmentItemDto;
	targetDate: string;
	targetStartAt: string;
	targetEndAt: string;
	targetVeterinarianId: number | null;
	source: "DND" | "KEYBOARD_OR_SHEET";
}

export interface BookingPrefillDraft {
	mode: "create" | "edit";
	editingAppointmentId: number | null;
	appointmentDate: string;
	startMinuteOfDay: number;
	durationMinutes: number;
	veterinarianId: number | null;
	ownerId: number | null;
	petId: number | null;
	appointmentType: AppointmentTypeDto;
	bookingChannel: "COUNTER" | "PHONE" | "LINE_OA" | "OTHER";
	selectedServiceIds: number[];
	appointmentReason: string;
	internalNotes: string;
	confirmImmediately: boolean;
	linkedFollowUpId: number | null;
	linkedVaccinePlanId: number | null;
}

export interface BookingValidationError {
	field: "pet" | "services" | "schedule" | "reason" | null;
	message: string;
}

export const FREQUENT_APPOINTMENT_TYPES: readonly AppointmentTypeDto[] = [
	"CONSULTATION",
	"VACCINATION",
	"HEALTH_CHECK",
	"FOLLOW_UP",
];

export const OTHER_APPOINTMENT_TYPES: readonly AppointmentTypeDto[] = [
	"MEDICAL_TREATMENT",
	"SURGERY",
	"DENTAL",
	"DIAGNOSTIC",
	"OTHER",
];

export interface SlotActionPopoverTarget {
	appointmentDate: string;
	veterinarianId: number | null;
	startMinuteOfDay: number;
}

export interface AppointmentTypeVisualMeta {
	label: string;
	accentClass: string;
	surfaceClass: string;
	badgeDotClass: string;
	textClass: string;
}

export const APPOINTMENT_TYPE_VISUAL_MAP: Record<
	AppointmentTypeDto,
	AppointmentTypeVisualMeta
> = {
	CONSULTATION: {
		label: "ตรวจรักษาทั่วไป",
		accentClass: "bg-info",
		surfaceClass: "bg-info/10 hover:bg-info/15",
		badgeDotClass: "bg-info",
		textClass: "text-info",
	},
	HEALTH_CHECK: {
		label: "ตรวจสุขภาพ",
		accentClass: "bg-primary",
		surfaceClass: "bg-primary/10 hover:bg-primary/15",
		badgeDotClass: "bg-primary",
		textClass: "text-primary",
	},
	VACCINATION: {
		label: "ฉีดวัคซีน",
		accentClass: "bg-success",
		surfaceClass: "bg-success/10 hover:bg-success/15",
		badgeDotClass: "bg-success",
		textClass: "text-success",
	},
	FOLLOW_UP: {
		label: "ตรวจติดตามอาการ",
		accentClass: "bg-chart-2",
		surfaceClass: "bg-chart-2/15 hover:bg-chart-2/20",
		badgeDotClass: "bg-chart-2",
		textClass: "text-primary",
	},
	MEDICAL_TREATMENT: {
		label: "รับการรักษาต่อเนื่อง",
		accentClass: "bg-warning",
		surfaceClass: "bg-warning/15 hover:bg-warning/20",
		badgeDotClass: "bg-warning",
		textClass: "text-warning",
	},
	SURGERY: {
		label: "ผ่าตัด",
		accentClass: "bg-destructive",
		surfaceClass: "bg-destructive/10 hover:bg-destructive/15",
		badgeDotClass: "bg-destructive",
		textClass: "text-destructive",
	},
	DENTAL: {
		label: "ทันตกรรม",
		accentClass: "bg-chart-4",
		surfaceClass: "bg-chart-4/15 hover:bg-chart-4/20",
		badgeDotClass: "bg-chart-4",
		textClass: "text-primary",
	},
	DIAGNOSTIC: {
		label: "ตรวจวิเคราะห์เพิ่มเติม",
		accentClass: "bg-chart-3",
		surfaceClass: "bg-chart-3/15 hover:bg-chart-3/20",
		badgeDotClass: "bg-chart-3",
		textClass: "text-primary",
	},
	OTHER: {
		label: "บริการอื่น ๆ",
		accentClass: "bg-muted-foreground",
		surfaceClass: "bg-muted/70 hover:bg-muted",
		badgeDotClass: "bg-muted-foreground",
		textClass: "text-muted-foreground",
	},
};

export interface AppointmentTypeLegendItem extends AppointmentTypeVisualMeta {
	type: AppointmentTypeDto;
}

export const APPOINTMENT_TYPE_LEGEND_ORDER: readonly AppointmentTypeDto[] = [
	"CONSULTATION",
	"HEALTH_CHECK",
	"VACCINATION",
	"FOLLOW_UP",
	"MEDICAL_TREATMENT",
	"SURGERY",
	"DENTAL",
	"DIAGNOSTIC",
	"OTHER",
] as const;

export const APPOINTMENT_TYPE_LEGEND_ITEMS: readonly AppointmentTypeLegendItem[] =
	APPOINTMENT_TYPE_LEGEND_ORDER.map((type) => ({
		type,
		...APPOINTMENT_TYPE_VISUAL_MAP[type],
	}));

export interface AppointmentColumnDefinition {
	key: AppointmentColumnKey;
	label: string;
	locked?: boolean;
	defaultVisible: boolean;
}

export const APPOINTMENT_TABLE_COLUMNS: readonly AppointmentColumnDefinition[] =
	[
		{
			key: "schedule",
			label: "วัน-เวลานัด",
			locked: true,
			defaultVisible: true,
		},
		{
			key: "patient",
			label: "สัตว์เลี้ยง / เจ้าของ",
			locked: true,
			defaultVisible: true,
		},
		{
			key: "typeAndServices",
			label: "ประเภท & บริการ",
			defaultVisible: true,
		},
		{
			key: "veterinarian",
			label: "สัตวแพทย์",
			defaultVisible: true,
		},
		{
			key: "confirmation",
			label: "ยืนยันนัด / ช่องทาง",
			defaultVisible: true,
		},
		{
			key: "status",
			label: "สถานะนัด",
			locked: true,
			defaultVisible: true,
		},
	] as const;

export const DEFAULT_VISIBLE_APPOINTMENT_COLUMNS: readonly AppointmentColumnKey[] =
	APPOINTMENT_TABLE_COLUMNS.filter((col) => col.defaultVisible).map(
		(col) => col.key,
	);

export const LOCKED_APPOINTMENT_COLUMNS: ReadonlySet<AppointmentColumnKey> =
	new Set(
		APPOINTMENT_TABLE_COLUMNS.filter((col) => col.locked).map((col) => col.key),
	);

export const APPOINTMENT_COLUMNS_STORAGE_KEY =
	"vet-care.appointments.list-visible-columns.v1";

export const INACTIVE_BOOKING_STATUSES: ReadonlySet<BookingStatusDto> = new Set(
	["COMPLETED", "CANCELLED", "NO_SHOW", "RESCHEDULED"],
);

export interface BookingStatusBadgeMeta {
	label: string;
	tone: "warning" | "info" | "success" | "negative" | "ghost";
}

export interface ConfirmationStatusBadgeMeta {
	label: string;
	tone: "warning" | "success" | "negative" | "ghost";
}

export const BOOKING_STATUS_META_MAP: Record<
	BookingStatusDto,
	BookingStatusBadgeMeta
> = {
	PENDING_CONFIRMATION: { label: "รอยืนยันนัด", tone: "warning" },
	CONFIRMED: { label: "ยืนยันนัดแล้ว", tone: "info" },
	CHECKED_IN: { label: "มาถึงคลินิกแล้ว", tone: "info" },
	IN_SERVICE: { label: "กำลังรับบริการ", tone: "info" },
	COMPLETED: { label: "เสร็จสิ้น", tone: "success" },
	CANCELLED: { label: "ยกเลิกนัด", tone: "negative" },
	NO_SHOW: { label: "ไม่มาตามนัด", tone: "negative" },
	RESCHEDULED: { label: "เลื่อนนัดแล้ว", tone: "ghost" },
};

export const CONFIRMATION_STATUS_META_MAP: Record<
	ConfirmationStatusDto,
	ConfirmationStatusBadgeMeta
> = {
	PENDING: { label: "รอติดต่อยืนยัน", tone: "warning" },
	CONFIRMED: { label: "ลูกค้ายืนยันมา", tone: "success" },
	DECLINED: { label: "ลูกค้าปฏิเสธนัด", tone: "negative" },
	NO_RESPONSE: { label: "ติดต่อไม่ได้", tone: "ghost" },
};
