import type {
	AppointmentItemDto,
	AppointmentPetStatusDto,
	AppointmentPetTemperamentDto,
	AppointmentTypeDto,
	BookingChannelDto,
	BookingStatusDto,
	CancellationTypeDto,
	ConfirmationStatusDto,
	FollowUpTypeDto,
	QueuePriorityLevelDto,
	ReminderChannelDto,
	ReminderDeliveryStatusDto,
	ReminderTypeDto,
	ScheduleExceptionTypeDto,
	VaccinePlanCategoryDto,
	VaccinePlanStatusDto,
} from "#/shared/schemas/appointments.schema";
import {
	BOOKING_STATUS_META_MAP,
	CONFIRMATION_STATUS_META_MAP,
} from "./appointments.model";

export interface AllowedAppointmentActions {
	canDrag: boolean;
	canConfirmBooking: boolean;
	canUpdateConfirmation: boolean;
	canCheckIn: boolean;
	canEditDetails: boolean;
	canReschedule: boolean;
	canMarkNoShow: boolean;
	canCancel: boolean;
	canSendReminder: boolean;
	dragDisabledReason: string | null;
}

const NON_DRAGGABLE_REASON_MAP: Record<BookingStatusDto, string | null> = {
	PENDING_CONFIRMATION: null,
	CONFIRMED: null,
	CHECKED_IN: "เช็คอินเข้าคิวแล้ว ไม่สามารถลากย้ายเวลานัดได้",
	IN_SERVICE: "กำลังรับบริการในห้องตรวจ ไม่สามารถย้ายเวลานัดได้",
	COMPLETED: "รับบริการเสร็จสิ้นแล้ว",
	CANCELLED: "นัดหมายถูกยกเลิกแล้ว",
	NO_SHOW: "บันทึกไม่มาตามนัดแล้ว (กดเลื่อนนัดเพื่อสร้างใบนัดใหม่)",
	RESCHEDULED: "ถูกเลื่อนไปใบนัดใหม่แล้ว",
};

/**
 * Pure State Transition Guard table (`DP-BEH-007` State pattern translated idiomatically).
 */
export function getAllowedAppointmentActions(
	appointment: Pick<AppointmentItemDto, "bookingStatus">,
): AllowedAppointmentActions {
	const status = appointment.bookingStatus;
	const isEditable =
		status === "PENDING_CONFIRMATION" || status === "CONFIRMED";
	const canReschedule = isEditable || status === "NO_SHOW";

	return {
		canDrag: isEditable,
		canConfirmBooking: status === "PENDING_CONFIRMATION",
		canUpdateConfirmation: isEditable,
		canCheckIn: isEditable,
		canEditDetails: isEditable,
		canReschedule,
		canMarkNoShow: isEditable,
		canCancel: isEditable,
		canSendReminder: isEditable,
		dragDisabledReason: NON_DRAGGABLE_REASON_MAP[status],
	};
}

export function canTransitionBookingStatus(
	from: BookingStatusDto,
	to: BookingStatusDto,
): boolean {
	const allowed: Record<BookingStatusDto, readonly BookingStatusDto[]> = {
		PENDING_CONFIRMATION: [
			"CONFIRMED",
			"CHECKED_IN",
			"RESCHEDULED",
			"CANCELLED",
			"NO_SHOW",
		],
		CONFIRMED: ["CHECKED_IN", "RESCHEDULED", "CANCELLED", "NO_SHOW"],
		CHECKED_IN: ["IN_SERVICE", "CANCELLED"],
		IN_SERVICE: ["COMPLETED"],
		COMPLETED: [],
		CANCELLED: [],
		NO_SHOW: ["RESCHEDULED"],
		RESCHEDULED: [],
	};
	return allowed[from].includes(to);
}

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
		case "DIAGNOSTIC":
			return "ตรวจวิเคราะห์เพิ่มเติม";
		case "OTHER":
			return "บริการอื่น ๆ";
	}
}

export function getBookingChannelLabel(channel: BookingChannelDto): string {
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

export function getBookingStatusMeta(status: BookingStatusDto) {
	return BOOKING_STATUS_META_MAP[status];
}

export function getConfirmationStatusMeta(status: ConfirmationStatusDto) {
	return CONFIRMATION_STATUS_META_MAP[status];
}

export function getCancellationTypeLabel(type: CancellationTypeDto): string {
	switch (type) {
		case "OWNER_REQUEST":
			return "เจ้าของขอยกเลิก";
		case "VET_UNAVAILABLE":
			return "สัตวแพทย์ไม่สะดวกปฏิบัติงาน";
		case "CLINIC_CLOSURE":
			return "คลินิกปิดให้บริการ";
		case "OTHER":
			return "สาเหตุอื่น ๆ";
	}
}

export function getScheduleExceptionTypeLabel(
	type: ScheduleExceptionTypeDto,
): string {
	switch (type) {
		case "SURGERY_BLOCK":
			return "กันเวลาผ่าตัด";
		case "EMERGENCY_BUFFER":
			return "กันเวลาฉุกเฉิน";
		case "BREAK":
			return "เวลาพัก";
		case "NO_BOOKING_SLOT":
			return "งดรับนัดชั่วคราว";
		case "EXTRA_OPEN_SLOT":
			return "เปิดรับนัดเพิ่มพิเศษ";
	}
}

export function getReminderTypeLabel(type: ReminderTypeDto): string {
	switch (type) {
		case "BEFORE_APPOINTMENT":
			return "แจ้งเตือนก่อนวันนัด";
		case "CONFIRMATION_FOLLOW_UP":
			return "ติดตามยืนยันนัด";
		case "APPOINTMENT_UPDATE":
			return "แจ้งเปลี่ยนนัดหมาย";
		case "APPOINTMENT_CANCELLATION":
			return "แจ้งยกเลิกนัดหมาย";
	}
}

export function getReminderChannelLabel(channel: ReminderChannelDto): string {
	switch (channel) {
		case "PHONE":
			return "โทรศัพท์";
		case "LINE_OA":
			return "ไลน์คลินิก";
		case "SMS":
			return "ข้อความสั้น";
		case "EMAIL":
			return "อีเมล";
	}
}

export function getReminderDeliveryStatusMeta(
	status: ReminderDeliveryStatusDto,
): {
	label: string;
	tone: "warning" | "info" | "success" | "negative" | "ghost";
} {
	switch (status) {
		case "PENDING":
			return { label: "รอส่ง", tone: "warning" };
		case "SENT":
			return { label: "ส่งออกแล้ว", tone: "info" };
		case "DELIVERED":
			return { label: "ส่งถึงผู้รับแล้ว", tone: "success" };
		case "FAILED":
			return { label: "ส่งไม่สำเร็จ", tone: "negative" };
		case "CANCELLED":
			return { label: "ยกเลิกการส่ง", tone: "ghost" };
		case "BLOCKED_NO_CONSENT":
			return { label: "ระงับส่งเนื่องจากไม่ยินยอม", tone: "ghost" };
	}
}

export function isDigitalReminderChannel(channel: ReminderChannelDto): boolean {
	return channel === "LINE_OA" || channel === "SMS" || channel === "EMAIL";
}

export function getFollowUpTypeLabel(type: FollowUpTypeDto): string {
	switch (type) {
		case "RECHECK":
			return "ตรวจซ้ำดูอาการ";
		case "SUTURE_REMOVAL":
			return "นัดตัดไหม";
		case "LAB_RECHECK":
			return "นัดตรวจแล็บซ้ำ";
		case "VACCINE_NEXT":
			return "นัดวัคซีนเข็มถัดไป";
		case "PHONE_CHECK":
			return "โทรติดตามอาการ";
	}
}

export function getVaccineCategoryLabel(
	category: VaccinePlanCategoryDto,
): string {
	switch (category) {
		case "VACCINE":
			return "วัคซีน";
		case "DEWORMING":
			return "ถ่ายพยาธิ";
		case "PARASITE_CONTROL":
			return "เห็บหมัด/หนอนหัวใจ";
	}
}

export function getVaccinePlanStatusMeta(status: VaccinePlanStatusDto): {
	label: string;
	tone: "warning" | "info" | "success" | "negative" | "ghost";
} {
	switch (status) {
		case "PLANNED":
			return { label: "วางแผนไว้ล่วงหน้า", tone: "ghost" };
		case "DUE":
			return { label: "ครบกำหนด", tone: "warning" };
		case "OVERDUE":
			return { label: "เลยกำหนด", tone: "negative" };
		case "COMPLETED":
			return { label: "ดำเนินการแล้ว", tone: "success" };
		case "SKIPPED":
			return { label: "ข้ามรอบนี้", tone: "ghost" };
		case "CANCELLED":
			return { label: "ยกเลิกแผน", tone: "negative" };
	}
}

export function getPriorityLevelLabel(priority: QueuePriorityLevelDto): string {
	switch (priority) {
		case "NORMAL":
			return "ปกติ";
		case "URGENT":
			return "เร่งด่วน";
		case "EMERGENCY":
			return "ฉุกเฉิน";
	}
}

export function getPetStatusMeta(status: AppointmentPetStatusDto): {
	label: string;
	canBook: boolean;
} {
	switch (status) {
		case "ACTIVE":
			return { label: "ปกติ", canBook: true };
		case "INACTIVE":
			return { label: "ไม่เคลื่อนไหว", canBook: true };
		case "LOST":
			return { label: "สูญหาย", canBook: false };
		case "TRANSFERRED":
			return { label: "โอนย้ายคลินิก", canBook: false };
		case "DECEASED":
			return { label: "เสียชีวิต", canBook: false };
	}
}

export function getTemperamentCautionLabel(
	temperament: AppointmentPetTemperamentDto,
): string | null {
	switch (temperament) {
		case "DOCILE":
			return null;
		case "NERVOUS":
			return "ตื่นกลัว / ระมัดระวัง";
		case "AGGRESSIVE":
			return "ดุ / ระวังกัด";
		case "NEEDS_MUZZLE":
			return "ต้องใส่ตะกร้อครอบปาก";
	}
}
