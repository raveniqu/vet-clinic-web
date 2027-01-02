import type {
	AppointmentBookingChannelDto,
	AppointmentBookingStatusDto,
	AppointmentConfirmationStatusDto,
	AppointmentPriorityLevelDto,
	AppointmentSourceDto,
	AppointmentTypeDto,
} from "#/shared/schemas/appointments/appointment-enums.schema";

export type ReceptionStatusBadgeTone =
	| "warning"
	| "info"
	| "success"
	| "negative"
	| "ghost";

export interface BookingStatusBadgeMeta {
	label: string;
	tone: ReceptionStatusBadgeTone;
}

export interface ConfirmationStatusMeta {
	label: string;
	shortLabel: string;
	tone: Exclude<ReceptionStatusBadgeTone, "info">;
}

export const INACTIVE_BOOKING_STATUSES: ReadonlySet<AppointmentBookingStatusDto> =
	new Set(["COMPLETED", "CANCELLED", "NO_SHOW", "RESCHEDULED"]);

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

export function getAppointmentTypeLabel(type: AppointmentTypeDto): string {
	switch (type) {
		case "CONSULTATION":
			return "ตรวจรักษาทั่วไป";
		case "HEALTH_CHECK":
			return "ตรวจสุขภาพ";
		case "VACCINATION":
			return "ฉีดวัคซีน";
		case "FOLLOW_UP":
			return "ตรวจติดตามอาการ";
		case "MEDICAL_TREATMENT":
			return "รับการรักษาต่อเนื่อง";
		case "SURGERY":
			return "ผ่าตัด";
		case "DENTAL":
			return "ทันตกรรม";
		case "LABORATORY":
			return "ตรวจทางห้องปฏิบัติการ";
		case "DIAGNOSTIC":
			return "ตรวจวินิจฉัยเพิ่มเติม";
		case "PREVENTIVE_CARE":
			return "ป้องกันโรคและปรสิต";
		case "WOUND_CARE":
			return "ทำแผลและดูแลบาดแผล";
		case "OTHER":
			return "บริการอื่น ๆ";
	}
}

export function getBookingChannelLabel(
	channel: AppointmentBookingChannelDto,
): string {
	switch (channel) {
		case "COUNTER":
			return "หน้าเคาน์เตอร์";
		case "PHONE":
			return "โทรศัพท์";
		case "LINE_OA":
			return "LINE OA";
		case "OTHER":
			return "ช่องทางอื่น";
	}
}

export function getAppointmentSourceLabel(
	source: AppointmentSourceDto,
): string {
	return source === "WALK_IN" ? "Walk-in" : "นัดล่วงหน้า";
}

export function getBookingStatusLabel(
	status: AppointmentBookingStatusDto,
): string {
	return BOOKING_STATUS_META_MAP[status].label;
}

export function getConfirmationStatusLabel(
	status: AppointmentConfirmationStatusDto,
): string {
	return CONFIRMATION_STATUS_META_MAP[status].label;
}

export function getPriorityLabel(
	priority: AppointmentPriorityLevelDto,
): string {
	switch (priority) {
		case "NORMAL":
			return "ปกติ";
		case "URGENT":
			return "เร่งด่วน";
		case "EMERGENCY":
			return "ฉุกเฉิน";
	}
}
