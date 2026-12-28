import type {
	AppointmentBookingChannelDto,
	AppointmentBookingStatusDto,
	AppointmentConfirmationStatusDto,
	AppointmentTypeDto,
} from "#/shared/schemas/appointments/appointment-enums.schema";
import type {
	QueuePriorityLevelDto,
	QueueStatusDto,
} from "#/shared/schemas/queues/queue-enums.schema";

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

export const INACTIVE_BOOKING_STATUSES: ReadonlySet<AppointmentBookingStatusDto> =
	new Set(["COMPLETED", "CANCELLED", "NO_SHOW", "RESCHEDULED"]);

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
			return "ไลน์คลินิก";
		case "OTHER":
			return "ช่องทางอื่น ๆ";
	}
}

export function getBookingStatusLabel(
	status: AppointmentBookingStatusDto,
): string {
	return BOOKING_STATUS_META_MAP[status].label;
}

export function getConfirmationStatusLabel(
	status: AppointmentConfirmationStatusDto,
): string {
	switch (status) {
		case "PENDING":
			return "รอติดต่อยืนยัน";
		case "CONFIRMED":
			return "ลูกค้ายืนยันมา";
		case "DECLINED":
			return "ลูกค้าปฏิเสธนัด";
		case "NO_RESPONSE":
			return "ติดต่อไม่ได้";
	}
}

export function getPriorityLabel(priority: QueuePriorityLevelDto): string {
	switch (priority) {
		case "NORMAL":
			return "ปกติ";
		case "URGENT":
			return "เร่งด่วน";
		case "EMERGENCY":
			return "ฉุกเฉิน";
	}
}

export function getQueueStatusLabel(status: QueueStatusDto): string {
	switch (status) {
		case "WAITING":
			return "รอเรียกคิว";
		case "IN_SERVICE":
			return "กำลังตรวจ";
		case "ON_HOLD":
			return "รอผลตรวจ";
		case "COMPLETED":
			return "เสร็จสิ้น";
		case "CANCELLED":
			return "ยกเลิกคิว";
	}
}

export function getQueueStatusTone(
	status: QueueStatusDto,
): ReceptionStatusBadgeTone {
	switch (status) {
		case "WAITING":
		case "ON_HOLD":
			return "warning";
		case "IN_SERVICE":
			return "info";
		case "COMPLETED":
			return "success";
		case "CANCELLED":
			return "negative";
	}
}
