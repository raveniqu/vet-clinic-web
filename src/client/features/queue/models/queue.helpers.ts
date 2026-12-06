import type {
	AppointmentServiceSnapshot,
	AppointmentType,
	BookingChannel,
	BookingStatus,
	ConfirmationStatus,
	EncounterStatus,
	PetReproductiveStatus,
	PetSex,
	PetSpeciesGroup,
	PetStatus,
	PetTemperament,
	QueueEntryItem,
	QueueEntryType,
	QueueLaneId,
	QueuePriorityLevel,
	QueueStatus,
	TodayAppointmentItem,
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

const THAI_DATE_FORMATTER = new Intl.DateTimeFormat("th-TH", {
	day: "numeric",
	month: "short",
	year: "numeric",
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

export function getQueueTransitionActionLabel(
	targetStatus: QueueStatus,
	currentStatus?: QueueStatus,
): string {
	switch (targetStatus) {
		case "CALLED":
			if (
				currentStatus === "ON_HOLD" ||
				currentStatus === "SKIPPED" ||
				currentStatus === "IN_SERVICE"
			) {
				return "เรียกคิวซ้ำ";
			}
			return "เรียกคิว";
		case "IN_SERVICE":
			if (currentStatus === "COMPLETED") {
				return "นำกลับเข้าห้องตรวจอีกครั้ง";
			}
			if (currentStatus === "WAITING") {
				return "ส่งเข้าตรวจทันที";
			}
			return "ส่งเข้าตรวจ (เปิด OPD)";
		case "ON_HOLD":
			if (currentStatus === "IN_SERVICE") {
				return "พักคิวชั่วคราว (รอผลตรวจ)";
			}
			return "พักคิวชั่วคราว";
		case "SKIPPED":
			return "ข้ามคิว (ไม่ขานรับ)";
		case "WAITING":
			if (currentStatus === "CANCELLED") {
				return "กู้คืนกลับเข้าคิวรอ";
			}
			if (currentStatus === "CALLED") {
				return "ย้อนกลับรอเรียก";
			}
			return "กลับเข้าคิวรอ";
		case "COMPLETED":
			return "เสร็จสิ้นคิว";
		case "CANCELLED":
			return "ยกเลิกคิว";
	}
}

export function getTemperamentMeta(temperament: PetTemperament): {
	label: string;
	tone: "ghost" | "warning" | "negative";
	requiresCaution: boolean;
} {
	switch (temperament) {
		case "DOCILE":
			return {
				label: "เชื่อง / จับบังคับปกติ",
				tone: "ghost",
				requiresCaution: false,
			};
		case "NERVOUS":
			return {
				label: "ตื่นกลัว / ระมัดระวัง",
				tone: "warning",
				requiresCaution: true,
			};
		case "AGGRESSIVE":
			return { label: "ดุ / ระวังกัด", tone: "negative", requiresCaution: true };
		case "NEEDS_MUZZLE":
			return {
				label: "ต้องใส่ตะกร้อครอบปาก",
				tone: "negative",
				requiresCaution: true,
			};
	}
}

export function getPetSexLabel(sex: PetSex): string {
	switch (sex) {
		case "MALE":
			return "เพศผู้";
		case "FEMALE":
			return "เพศเมีย";
		case "UNKNOWN":
			return "ไม่ระบุเพศ";
	}
}

export function getReproductiveStatusLabel(
	status: PetReproductiveStatus,
): string {
	switch (status) {
		case "NEUTERED":
			return "ทำหมันแล้ว";
		case "INTACT":
			return "ยังไม่ทำหมัน";
		case "UNKNOWN":
			return "ไม่ระบุ";
	}
}

export function getEncounterStatusMeta(status: EncounterStatus): {
	label: string;
	tone: "info" | "warning" | "success" | "negative";
} {
	switch (status) {
		case "IN_PROGRESS":
			return { label: "กำลังตรวจรักษา", tone: "info" };
		case "WAITING_RESULTS":
			return { label: "รอผลแล็บ / วินิจฉัย", tone: "warning" };
		case "READY_FOR_DISCHARGE":
			return { label: "พร้อมสรุปส่งกลับบ้าน", tone: "info" };
		case "CLOSED":
			return { label: "ปิดเคสทางคลินิกแล้ว", tone: "success" };
		case "CANCELLED":
			return { label: "ยกเลิกเวชระเบียน", tone: "negative" };
	}
}

export function getArrivalVarianceMeta(
	scheduledStartAt: string,
	arrivedAt: string,
): {
	label: string;
	tone: "info" | "success" | "warning";
} {
	const startMs = new Date(scheduledStartAt).getTime();
	const arrivedMs = new Date(arrivedAt).getTime();
	if (Number.isNaN(startMs) || Number.isNaN(arrivedMs)) {
		return { label: "มาถึงแล้ว", tone: "info" };
	}
	const diffMinutes = Math.round((arrivedMs - startMs) / 60_000);
	if (diffMinutes <= -5) {
		return {
			label: `มาก่อนนัด ${Math.abs(diffMinutes)} นาที`,
			tone: "info",
		};
	}
	if (diffMinutes > 10) {
		return {
			label: `มาช้ากว่านัด ${diffMinutes} นาที`,
			tone: "warning",
		};
	}
	return { label: "มาตรงเวลานัด", tone: "success" };
}

export function getAppointmentServicesTotalMinutes(
	services: readonly AppointmentServiceSnapshot[],
): number {
	return services.reduce((sum, item) => sum + item.durationMinutes, 0);
}

export function formatThaiDateOnlyLabel(dateString: string): string {
	const parsed = new Date(`${dateString}T00:00:00+07:00`);
	if (Number.isNaN(parsed.getTime())) return dateString;
	return THAI_DATE_FORMATTER.format(parsed);
}

export function formatThaiDateTimeLabel(isoDateTime: string | null): string {
	if (!isoDateTime) return "—";
	const parsed = new Date(isoDateTime);
	if (Number.isNaN(parsed.getTime())) return "—";
	return `${THAI_DATE_FORMATTER.format(parsed)} · ${THAI_TIME_FORMATTER.format(parsed)} น.`;
}

export function generateMockEncounterNumber(sequenceNumber: number): string {
	const letters = ["OP", "CL", "VT", "RX", "DX"];
	const code = letters[sequenceNumber % letters.length] ?? "OP";
	return `ENC-202612-${code}${String(sequenceNumber + 10).padStart(4, "0")}`;
}

export function generateMockOwnerCode(ownerId: number): string {
	const letters = ["WK", "NW", "VC", "PT", "CT"];
	const code = letters[ownerId % letters.length] ?? "WK";
	return `OWN-202612-${code}${String(ownerId).padStart(4, "0")}`;
}

export function generateMockPetCode(petId: number): string {
	const letters = ["WK", "NW", "VC", "PT", "CT"];
	const code = letters[petId % letters.length] ?? "WK";
	return `PET-202612-${code}${String(petId).padStart(4, "0")}`;
}

export function getPetStatusMeta(status: PetStatus): {
	label: string;
	tone: "success" | "ghost" | "negative" | "info";
	canQueue: boolean;
} {
	switch (status) {
		case "ACTIVE":
			return { label: "ปกติ พร้อมรับบริการ", tone: "success", canQueue: true };
		case "INACTIVE":
			return {
				label: "ปิดใช้งานชั่วคราว",
				tone: "ghost",
				canQueue: false,
			};
		case "LOST":
			return { label: "สูญหาย", tone: "negative", canQueue: false };
		case "TRANSFERRED":
			return {
				label: "ย้ายคลินิกถาวร",
				tone: "info",
				canQueue: false,
			};
		case "DECEASED":
			return { label: "เสียชีวิต", tone: "ghost", canQueue: false };
	}
}

export function computeEstimatedQueuePosition(
	entries: readonly QueueEntryItem[],
	priorityLevel: QueuePriorityLevel,
): { waitingRank: number; totalWaitingAfterAdd: number } {
	const waitingEntries = entries.filter(
		(item) => item.queueStatus === "WAITING",
	);
	const incomingWeight = PRIORITY_SORT_WEIGHT[priorityLevel];
	const aheadCount = waitingEntries.filter(
		(item) => PRIORITY_SORT_WEIGHT[item.priorityLevel] <= incomingWeight,
	).length;

	return {
		waitingRank: aheadCount + 1,
		totalWaitingAfterAdd: waitingEntries.length + 1,
	};
}

export interface QueueSummaryMetrics {
	waitingCount: number;
	priorityWaitingCount: number;
	activeCareCount: number;
	calledCount: number;
	inServiceCount: number;
	holdOrSkippedCount: number;
	activeTotalCount: number;
	emergencyActiveCount: number;
	urgentActiveCount: number;
	pendingAppointmentsCount: number;
}

/**
 * Aggregates live active queue counts, urgency load, and pending check-ins
 * in a single pass for both desktop and mobile summary views.
 */
export function computeQueueSummaryMetrics(
	queueEntries: readonly QueueEntryItem[],
	todayAppointments: readonly TodayAppointmentItem[],
): QueueSummaryMetrics {
	let waitingCount = 0;
	let priorityWaitingCount = 0;
	let activeCareCount = 0;
	let calledCount = 0;
	let inServiceCount = 0;
	let holdOrSkippedCount = 0;
	let emergencyActiveCount = 0;
	let urgentActiveCount = 0;

	for (const entry of queueEntries) {
		let isActiveEntry = false;

		if (entry.queueStatus === "WAITING") {
			waitingCount += 1;
			isActiveEntry = true;
			if (entry.priorityLevel !== "NORMAL") {
				priorityWaitingCount += 1;
			}
		} else if (entry.queueStatus === "CALLED") {
			calledCount += 1;
			activeCareCount += 1;
			isActiveEntry = true;
		} else if (entry.queueStatus === "IN_SERVICE") {
			inServiceCount += 1;
			activeCareCount += 1;
			isActiveEntry = true;
		} else if (
			entry.queueStatus === "ON_HOLD" ||
			entry.queueStatus === "SKIPPED"
		) {
			holdOrSkippedCount += 1;
			isActiveEntry = true;
		}

		if (isActiveEntry) {
			if (entry.priorityLevel === "EMERGENCY") {
				emergencyActiveCount += 1;
			} else if (entry.priorityLevel === "URGENT") {
				urgentActiveCount += 1;
			}
		}
	}

	const pendingAppointmentsCount = todayAppointments.filter(
		(item) =>
			item.bookingStatus === "PENDING_CONFIRMATION" ||
			item.bookingStatus === "CONFIRMED",
	).length;

	return {
		waitingCount,
		priorityWaitingCount,
		activeCareCount,
		calledCount,
		inServiceCount,
		holdOrSkippedCount,
		activeTotalCount: waitingCount + activeCareCount + holdOrSkippedCount,
		emergencyActiveCount,
		urgentActiveCount,
		pendingAppointmentsCount,
	};
}
