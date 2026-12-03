import type {
	AppointmentType,
	BookingChannel,
	BookingStatus,
	ConfirmationStatus,
	PetSpeciesGroup,
	QueueEntryItem,
	QueueEntryType,
	QueueLaneId,
	QueuePriorityLevel,
	QueueStatus,
} from "./queue.model";

const PRIORITY_SORT_WEIGHT: Record<QueuePriorityLevel, number> = {
	EMERGENCY: 0,
	URGENT: 1,
	NORMAL: 2,
};

const THAI_TIME_FORMATTER = new Intl.DateTimeFormat("th-TH", {
	hour: "2-digit",
	minute: "2-digit",
	hour12: false,
});

export function sortQueueEntries(
	entries: readonly QueueEntryItem[],
): QueueEntryItem[] {
	return [...entries].sort((a, b) => {
		const priorityDiff =
			PRIORITY_SORT_WEIGHT[a.priorityLevel] -
			PRIORITY_SORT_WEIGHT[b.priorityLevel];
		if (priorityDiff !== 0) return priorityDiff;

		const arrivedDiff =
			new Date(a.arrivedAt).getTime() - new Date(b.arrivedAt).getTime();
		if (arrivedDiff !== 0) return arrivedDiff;

		return a.sequenceNumber - b.sequenceNumber;
	});
}

export function mapQueueStatusToLane(status: QueueStatus): QueueLaneId {
	switch (status) {
		case "WAITING":
			return "WAITING";
		case "CALLED":
			return "CALLED";
		case "IN_SERVICE":
			return "IN_SERVICE";
		case "ON_HOLD":
		case "SKIPPED":
			return "HOLD_OR_SKIPPED";
		case "COMPLETED":
		case "CANCELLED":
			return "COMPLETED";
	}
}

export function mapLaneToDefaultStatus(laneId: QueueLaneId): QueueStatus {
	switch (laneId) {
		case "WAITING":
			return "WAITING";
		case "CALLED":
			return "CALLED";
		case "IN_SERVICE":
			return "IN_SERVICE";
		case "HOLD_OR_SKIPPED":
			return "ON_HOLD";
		case "COMPLETED":
			return "COMPLETED";
	}
}

export function formatQueueNumber(sequenceNumber: number): string {
	return `Q-${String(sequenceNumber).padStart(3, "0")}`;
}

export function getQueueStatusLabel(status: QueueStatus): string {
	switch (status) {
		case "WAITING":
			return "รอเรียกคิว";
		case "CALLED":
			return "กำลังเรียกคิว";
		case "IN_SERVICE":
			return "กำลังตรวจ";
		case "ON_HOLD":
			return "พักคิวชั่วคราว";
		case "COMPLETED":
			return "เสร็จสิ้น";
		case "SKIPPED":
			return "ข้ามคิว";
		case "CANCELLED":
			return "ยกเลิกคิว";
	}
}

export function getPriorityLabel(priority: QueuePriorityLevel): string {
	switch (priority) {
		case "NORMAL":
			return "ปกติ";
		case "URGENT":
			return "เร่งด่วน";
		case "EMERGENCY":
			return "ฉุกเฉิน";
	}
}

export function getEntryTypeLabel(entryType: QueueEntryType): string {
	switch (entryType) {
		case "APPOINTMENT":
			return "มีนัดหมาย";
		case "WALK_IN":
			return "มาโดยไม่นัด";
	}
}

export function getAppointmentTypeLabel(type: AppointmentType): string {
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

export function getBookingStatusLabel(status: BookingStatus): string {
	switch (status) {
		case "PENDING_CONFIRMATION":
			return "รอยืนยันนัด";
		case "CONFIRMED":
			return "ยืนยันนัดแล้ว";
		case "CHECKED_IN":
			return "มาถึงคลินิกแล้ว";
		case "IN_SERVICE":
			return "กำลังรับบริการ";
		case "COMPLETED":
			return "เสร็จสิ้น";
		case "CANCELLED":
			return "ยกเลิกนัด";
		case "NO_SHOW":
			return "ไม่มาตามนัด";
		case "RESCHEDULED":
			return "เลื่อนนัดแล้ว";
	}
}

export function getConfirmationStatusLabel(status: ConfirmationStatus): string {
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

export function getBookingChannelLabel(channel: BookingChannel): string {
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

export function getSpeciesDefaultLabel(group: PetSpeciesGroup): string {
	switch (group) {
		case "CANINE":
			return "สุนัข";
		case "FELINE":
			return "แมว";
		case "RABBIT":
			return "กระต่าย";
		case "HAMSTER":
			return "แฮมสเตอร์";
		case "AVIAN":
			return "นก";
		case "SNAKE":
			return "งู";
		case "TURTLE":
			return "เต่า";
		case "EXOTIC":
			return "สัตว์พิเศษ";
	}
}

export function formatThaiShortTime(isoDateTime: string | null): string {
	if (!isoDateTime) return "—";
	const parsed = new Date(isoDateTime);
	if (Number.isNaN(parsed.getTime())) return "—";
	return THAI_TIME_FORMATTER.format(parsed);
}

export function formatThaiTimeLabel(isoDateTime: string | null): string {
	const formatted = formatThaiShortTime(isoDateTime);
	return formatted === "—" ? "—" : `${formatted} น.`;
}

export function formatThaiTimeRange(startIso: string, endIso: string): string {
	const start = new Date(startIso);
	const end = new Date(endIso);
	if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
		return "—";
	}
	return `${THAI_TIME_FORMATTER.format(start)}–${THAI_TIME_FORMATTER.format(end)} น.`;
}

export function getElapsedMinutes(
	fromIso: string,
	toIso: string,
): number | null {
	const fromMs = new Date(fromIso).getTime();
	const toMs = new Date(toIso).getTime();
	if (Number.isNaN(fromMs) || Number.isNaN(toMs)) return null;
	return Math.max(0, Math.round((toMs - fromMs) / 60_000));
}

export function formatElapsedDuration(
	fromIso: string,
	toIso: string,
	prefix = "",
): string {
	const diffMinutes = getElapsedMinutes(fromIso, toIso);
	if (diffMinutes === null) return "—";
	if (diffMinutes === 0) {
		return prefix ? `${prefix} < 1 นาที` : "เพิ่งเข้ามา";
	}
	if (diffMinutes < 60) {
		return prefix ? `${prefix} ${diffMinutes} นาที` : `${diffMinutes} นาที`;
	}

	const hours = Math.floor(diffMinutes / 60);
	const mins = diffMinutes % 60;
	const durationText = mins > 0 ? `${hours} ชม. ${mins} นาที` : `${hours} ชม.`;
	return prefix ? `${prefix} ${durationText}` : durationText;
}

export function getNextPrimaryAction(status: QueueStatus): {
	targetStatus: QueueStatus;
	label: string;
} | null {
	switch (status) {
		case "WAITING":
			return { targetStatus: "CALLED", label: "เรียกคิว" };
		case "CALLED":
			return { targetStatus: "IN_SERVICE", label: "ส่งเข้าตรวจ" };
		case "IN_SERVICE":
			return { targetStatus: "COMPLETED", label: "เสร็จสิ้น" };
		case "ON_HOLD":
		case "SKIPPED":
			return { targetStatus: "CALLED", label: "เรียกอีกครั้ง" };
		case "COMPLETED":
		case "CANCELLED":
			return null;
	}
}

export function getSecondaryTransitions(
	status: QueueStatus,
): readonly QueueStatus[] {
	switch (status) {
		case "WAITING":
			return ["IN_SERVICE", "ON_HOLD", "CANCELLED"];
		case "CALLED":
			return ["SKIPPED", "ON_HOLD", "WAITING", "CANCELLED"];
		case "IN_SERVICE":
			return ["ON_HOLD", "CALLED"];
		case "ON_HOLD":
			return ["IN_SERVICE", "WAITING", "CANCELLED"];
		case "SKIPPED":
			return ["WAITING", "CANCELLED"];
		case "COMPLETED":
			return ["IN_SERVICE"];
		case "CANCELLED":
			return ["WAITING"];
	}
}
