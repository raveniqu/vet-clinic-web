import { getAppointmentTypeLabel } from "#/client/features/appointments/helpers/queue/queue-status.helper";
import { SCHEDULE_EXCEPTION_TYPE_LABEL_MAP } from "#/client/shared/helpers/appointment-slot-availability.helper";
import type {
	AppointmentBookingStatusDto,
	AppointmentTypeDto,
} from "#/shared/schemas/appointments/appointment-enums.schema";
import type { ScheduleExceptionTypeDto } from "#/shared/schemas/employees/employee-enums.schema";

export interface AppointmentTypeVisualMeta {
	label: string;
	accentClass: string;
	surfaceClass: string;
	badgeDotClass: string;
	textClass: string;
}

const APPOINTMENT_TYPE_STYLE_MAP: Record<
	AppointmentTypeDto,
	Omit<AppointmentTypeVisualMeta, "label">
> = {
	CONSULTATION: {
		accentClass: "bg-info",
		surfaceClass: "bg-info/10 hover:bg-info/15",
		badgeDotClass: "bg-info",
		textClass: "text-info",
	},
	HEALTH_CHECK: {
		accentClass: "bg-primary",
		surfaceClass: "bg-primary/10 hover:bg-primary/15",
		badgeDotClass: "bg-primary",
		textClass: "text-primary",
	},
	VACCINATION: {
		accentClass: "bg-success",
		surfaceClass: "bg-success/10 hover:bg-success/15",
		badgeDotClass: "bg-success",
		textClass: "text-success",
	},
	FOLLOW_UP: {
		accentClass: "bg-chart-2",
		surfaceClass: "bg-chart-2/15 hover:bg-chart-2/20",
		badgeDotClass: "bg-chart-2",
		textClass: "text-primary",
	},
	MEDICAL_TREATMENT: {
		accentClass: "bg-warning",
		surfaceClass: "bg-warning/15 hover:bg-warning/20",
		badgeDotClass: "bg-warning",
		textClass: "text-warning",
	},
	SURGERY: {
		accentClass: "bg-destructive",
		surfaceClass: "bg-destructive/10 hover:bg-destructive/15",
		badgeDotClass: "bg-destructive",
		textClass: "text-destructive",
	},
	DENTAL: {
		accentClass: "bg-chart-4",
		surfaceClass: "bg-chart-4/15 hover:bg-chart-4/20",
		badgeDotClass: "bg-chart-4",
		textClass: "text-primary",
	},
	LABORATORY: {
		accentClass: "bg-chart-5",
		surfaceClass: "bg-chart-5/15 hover:bg-chart-5/20",
		badgeDotClass: "bg-chart-5",
		textClass: "text-primary",
	},
	DIAGNOSTIC: {
		accentClass: "bg-chart-3",
		surfaceClass: "bg-chart-3/15 hover:bg-chart-3/20",
		badgeDotClass: "bg-chart-3",
		textClass: "text-primary",
	},
	PREVENTIVE_CARE: {
		accentClass: "bg-chart-1",
		surfaceClass: "bg-chart-1/15 hover:bg-chart-1/20",
		badgeDotClass: "bg-chart-1",
		textClass: "text-primary",
	},
	WOUND_CARE: {
		accentClass: "bg-warning",
		surfaceClass: "bg-warning/10 hover:bg-warning/15",
		badgeDotClass: "bg-warning",
		textClass: "text-warning",
	},
	OTHER: {
		accentClass: "bg-muted-foreground",
		surfaceClass: "bg-muted/70 hover:bg-muted",
		badgeDotClass: "bg-muted-foreground",
		textClass: "text-muted-foreground",
	},
};

export function getAppointmentTypeVisualMeta(
	type: AppointmentTypeDto,
): AppointmentTypeVisualMeta {
	return {
		label: getAppointmentTypeLabel(type),
		...APPOINTMENT_TYPE_STYLE_MAP[type],
	};
}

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
		...getAppointmentTypeVisualMeta(type),
	}));

export const INACTIVE_BOOKING_STATUSES: ReadonlySet<AppointmentBookingStatusDto> =
	new Set(["COMPLETED", "CANCELLED", "NO_SHOW", "RESCHEDULED"]);

export interface BookingStatusBadgeMeta {
	label: string;
	tone: "warning" | "info" | "success" | "negative" | "ghost";
}

export const BOOKING_STATUS_META_MAP: Record<
	AppointmentBookingStatusDto,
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

export function getScheduleExceptionTypeLabel(
	type: ScheduleExceptionTypeDto,
): string {
	return SCHEDULE_EXCEPTION_TYPE_LABEL_MAP[type];
}
