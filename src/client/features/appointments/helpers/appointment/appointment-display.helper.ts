import { SCHEDULE_EXCEPTION_TYPE_LABEL_MAP } from "#/client/shared/helpers/appointment-slot-availability.helper";
import { getAppointmentTypeLabel } from "#/client/shared/helpers/reception-display.helper";
import type {
	AppointmentBookingChannelDto,
	AppointmentBookingStatusDto,
	AppointmentCancellationTypeDto,
	AppointmentConfirmationStatusDto,
	AppointmentReminderChannelDto,
	AppointmentReminderDeliveryStatusDto,
	AppointmentReminderTypeDto,
	AppointmentTypeDto,
	ScheduleExceptionTypeDto,
} from "#/shared/schemas/appointments/appointment-enums.schema";
import type { AppointmentItemDto } from "#/shared/schemas/appointments/appointment-responses.schema";
import type {
	PetStatusDto,
	PetTemperamentDto,
} from "#/shared/schemas/pets/pet-enums.schema";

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
	IN_SERVICE: { label: "เข้าตรวจ", tone: "info" },
	COMPLETED: { label: "ปิดเคส", tone: "success" },
	CANCELLED: { label: "ยกเลิกนัด", tone: "negative" },
	NO_SHOW: { label: "ไม่มาตามนัด", tone: "negative" },
	RESCHEDULED: { label: "เลื่อนนัดแล้ว", tone: "ghost" },
};

export function getScheduleExceptionTypeLabel(
	type: ScheduleExceptionTypeDto,
): string {
	return SCHEDULE_EXCEPTION_TYPE_LABEL_MAP[type];
}

export const BOOKING_CHANNEL_LABEL_MAP: Record<
	AppointmentBookingChannelDto,
	string
> = {
	COUNTER: "หน้าเคาน์เตอร์",
	PHONE: "โทรศัพท์",
	LINE_OA: "LINE OA",
	OTHER: "ช่องทางอื่น",
};

export const REMINDER_CHANNEL_LABEL_MAP: Record<
	AppointmentReminderChannelDto,
	string
> = {
	PHONE: "โทรศัพท์แจ้ง",
	LINE_OA: "LINE OA",
};

export interface PetStatusBookingMeta {
	label: string;
	canBook: boolean;
	tone: "neutral" | "ghost" | "negative";
}

const PET_STATUS_BOOKING_META_MAP: Record<PetStatusDto, PetStatusBookingMeta> =
	{
		ACTIVE: { label: "ปกติ", canBook: true, tone: "neutral" },
		INACTIVE: { label: "ไม่ได้ใช้งาน", canBook: false, tone: "ghost" },
		LOST: { label: "สูญหาย", canBook: false, tone: "negative" },
		TRANSFERRED: { label: "โอนย้ายเจ้าของ", canBook: false, tone: "ghost" },
		DECEASED: { label: "เสียชีวิต", canBook: false, tone: "negative" },
	};

export function getPetStatusBookingMeta(
	status: PetStatusDto,
): PetStatusBookingMeta {
	return PET_STATUS_BOOKING_META_MAP[status];
}

export interface AllowedAppointmentActions {
	canDrag: boolean;
	canConfirmBooking: boolean;
	canUpdateConfirmation: boolean;
	canStartService: boolean;
	canCompleteCase: boolean;
	canOpenEncounter: boolean;
	canEditDetails: boolean;
	canReschedule: boolean;
	canMarkNoShow: boolean;
	canCancel: boolean;
	canSendReminder: boolean;
	canRebook: boolean;
	dragDisabledReason: string | null;
}

const NON_DRAGGABLE_REASON_MAP: Record<
	AppointmentBookingStatusDto,
	string | null
> = {
	PENDING_CONFIRMATION: null,
	CONFIRMED: null,
	IN_SERVICE: "เข้าตรวจแล้ว ไม่สามารถลากย้ายเวลานัดได้",
	COMPLETED: "ปิดเคสเรียบร้อยแล้ว",
	CANCELLED: "นัดหมายถูกยกเลิกแล้ว",
	NO_SHOW: "บันทึกไม่มาตามนัดแล้ว",
	RESCHEDULED: "ถูกเลื่อนไปใบนัดใหม่แล้ว",
};

export function getAllowedAppointmentActions(
	appointment: Pick<AppointmentItemDto, "bookingStatus" | "linkedEncounterId">,
): AllowedAppointmentActions {
	const status = appointment.bookingStatus;
	const isEditable =
		status === "PENDING_CONFIRMATION" || status === "CONFIRMED";
	const canReschedule = isEditable || status === "NO_SHOW";

	return {
		canDrag: isEditable,
		canConfirmBooking: status === "PENDING_CONFIRMATION",
		canUpdateConfirmation: isEditable,
		canStartService: isEditable,
		canCompleteCase: status === "IN_SERVICE",
		canOpenEncounter: appointment.linkedEncounterId !== null,
		canEditDetails: isEditable,
		canReschedule,
		canMarkNoShow: isEditable,
		canCancel: isEditable,
		canSendReminder: isEditable,
		canRebook: status === "NO_SHOW" || status === "CANCELLED",
		dragDisabledReason: NON_DRAGGABLE_REASON_MAP[status],
	};
}

export interface ConfirmationStatusMeta {
	label: string;
	shortLabel: string;
	tone: "warning" | "success" | "negative" | "ghost";
}

export const CONFIRMATION_STATUS_META_MAP: Record<
	AppointmentConfirmationStatusDto,
	ConfirmationStatusMeta
> = {
	PENDING: { label: "รอติดต่อยืนยัน", shortLabel: "รอติดต่อ", tone: "warning" },
	CONFIRMED: { label: "ลูกค้ายืนยันมา", shortLabel: "ยืนยันมา", tone: "success" },
	NO_RESPONSE: {
		label: "ติดต่อไม่ได้ / ไม่รับสาย",
		shortLabel: "ไม่รับสาย",
		tone: "ghost",
	},
	DECLINED: {
		label: "ลูกค้าปฏิเสธ / ขอเลื่อน",
		shortLabel: "ปฏิเสธ",
		tone: "negative",
	},
};

export const CANCELLATION_TYPE_LABEL_MAP: Record<
	AppointmentCancellationTypeDto,
	string
> = {
	OWNER_REQUEST: "เจ้าของสัตว์ขอยกเลิก",
	PROVIDER_UNAVAILABLE: "ผู้ให้บริการ/คลินิกไม่สะดวกให้บริการ",
	CLINIC_CLOSURE: "คลินิกปิดให้บริการ / ฉุกเฉิน",
	OTHER: "สาเหตุอื่น ๆ",
};

export const REMINDER_TYPE_LABEL_MAP: Record<
	AppointmentReminderTypeDto,
	string
> = {
	BEFORE_APPOINTMENT: "แจ้งเตือนล่วงหน้าก่อนวันนัด",
	CONFIRMATION_FOLLOW_UP: "ติดตามยืนยันการมานัด",
	APPOINTMENT_UPDATE: "แจ้งเปลี่ยนแปลงวัน-เวลานัดหมาย",
	APPOINTMENT_CANCELLATION: "แจ้งยกเลิกนัดหมาย",
};

export interface ReminderDeliveryMeta {
	label: string;
	tone: "warning" | "info" | "success" | "negative" | "ghost";
}

export const REMINDER_DELIVERY_META_MAP: Record<
	AppointmentReminderDeliveryStatusDto,
	ReminderDeliveryMeta
> = {
	PENDING: { label: "รอส่ง", tone: "warning" },
	SENT: { label: "ส่งแล้ว", tone: "info" },
	DELIVERED: { label: "ส่งถึงแล้ว", tone: "success" },
	FAILED: { label: "ส่งไม่สำเร็จ", tone: "negative" },
	CANCELLED: { label: "ยกเลิกการส่ง", tone: "ghost" },
	BLOCKED_NO_CONSENT: { label: "ระงับอัตโนมัติ", tone: "warning" },
};

const PHONE_REMINDER_DELIVERY_META_MAP: Record<
	AppointmentReminderDeliveryStatusDto,
	ReminderDeliveryMeta
> = {
	PENDING: { label: "รอติดต่อ", tone: "warning" },
	SENT: { label: "บันทึกการโทรแล้ว", tone: "info" },
	DELIVERED: { label: "ติดต่อได้", tone: "success" },
	FAILED: { label: "ไม่รับสาย / ติดต่อไม่ได้", tone: "negative" },
	CANCELLED: { label: "ยกเลิกแล้ว", tone: "ghost" },
	BLOCKED_NO_CONSENT: { label: "ระงับอัตโนมัติ", tone: "warning" },
};

export function getReminderDeliveryMeta(
	channel: AppointmentReminderChannelDto,
	status: AppointmentReminderDeliveryStatusDto,
): ReminderDeliveryMeta {
	if (channel === "PHONE") {
		return PHONE_REMINDER_DELIVERY_META_MAP[status];
	}
	return REMINDER_DELIVERY_META_MAP[status];
}

export interface PetTemperamentBadgeMeta {
	label: string;
	requiresCaution: boolean;
	tone: "warning" | "negative" | "ghost";
}

export const PET_TEMPERAMENT_META_MAP: Record<
	PetTemperamentDto,
	PetTemperamentBadgeMeta
> = {
	DOCILE: { label: "เชื่อง / ปกติ", requiresCaution: false, tone: "ghost" },
	NERVOUS: { label: "ตื่นกลัวง่าย", requiresCaution: true, tone: "warning" },
	AGGRESSIVE: {
		label: "ดุ / ระวังกัดข่วน",
		requiresCaution: true,
		tone: "negative",
	},
	NEEDS_MUZZLE: {
		label: "ต้องใส่ตะกร้อปาก",
		requiresCaution: true,
		tone: "negative",
	},
};

export function buildReminderChannelOptions(ownerAppointmentConsent: boolean): {
	value: AppointmentReminderChannelDto;
	label: string;
	disabled?: boolean;
}[] {
	const channels: readonly AppointmentReminderChannelDto[] = [
		"PHONE",
		"LINE_OA",
	];
	return channels.map((channel) => {
		const isDigitalBlocked = !ownerAppointmentConsent && channel !== "PHONE";
		const baseLabel = REMINDER_CHANNEL_LABEL_MAP[channel];
		return {
			value: channel,
			label: isDigitalBlocked ? `${baseLabel} (ไม่รับแจ้งเตือนอัตโนมัติ)` : baseLabel,
			disabled: isDigitalBlocked,
		};
	});
}
