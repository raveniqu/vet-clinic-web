import type {
	QueueLaneId,
	VetWorkloadView,
} from "#/client/features/appointments/models/queue/queue-board.model";
import type {
	AppointmentBookingChannelDto,
	AppointmentBookingStatusDto,
	AppointmentConfirmationStatusDto,
	AppointmentTypeDto,
} from "#/shared/schemas/appointments/appointment-enums.schema";
import type { EncounterStatusDto } from "#/shared/schemas/encounters/encounter-enums.schema";
import type {
	QueueEntryTypeDto,
	QueuePriorityLevelDto,
	QueueStatusDto,
} from "#/shared/schemas/queues/queue-enums.schema";
import type {
	QueueEntryDto,
	QueueServiceSnapshotDto,
	QueueVetSummaryDto,
} from "#/shared/schemas/queues/queue-responses.schema";

const PRIORITY_SORT_WEIGHT: Record<QueuePriorityLevelDto, number> = {
	EMERGENCY: 0,
	URGENT: 1,
	NORMAL: 2,
};

export function formatQueueNumber(sequenceNumber: number): string {
	return `Q-${String(sequenceNumber).padStart(3, "0")}`;
}

export function sortQueueEntries(
	entries: readonly QueueEntryDto[],
): QueueEntryDto[] {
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

export function mapQueueStatusToLane(status: QueueStatusDto): QueueLaneId {
	switch (status) {
		case "WAITING":
			return "WAITING";
		case "IN_SERVICE":
			return "IN_SERVICE";
		case "ON_HOLD":
			return "ON_HOLD";
		case "COMPLETED":
		case "CANCELLED":
			return "COMPLETED";
	}
}

export function filterQueueEntries(
	entries: readonly QueueEntryDto[],
	vetFilterId: number | "ALL",
	priorityFilter: QueuePriorityLevelDto | "ALL",
): readonly QueueEntryDto[] {
	if (vetFilterId === "ALL" && priorityFilter === "ALL") {
		return entries;
	}
	return entries.filter((entry) => {
		if (priorityFilter !== "ALL" && entry.priorityLevel !== priorityFilter) {
			return false;
		}
		if (vetFilterId !== "ALL" && entry.veterinarianId !== vetFilterId) {
			return false;
		}
		return true;
	});
}

export function groupQueueEntriesByLane(
	entries: readonly QueueEntryDto[],
): Record<QueueLaneId, readonly QueueEntryDto[]> {
	const grouped: Record<QueueLaneId, QueueEntryDto[]> = {
		WAITING: [],
		IN_SERVICE: [],
		ON_HOLD: [],
		COMPLETED: [],
	};
	for (const entry of entries) {
		grouped[mapQueueStatusToLane(entry.queueStatus)].push(entry);
	}
	return grouped;
}

export function mapLaneToDefaultStatus(laneId: QueueLaneId): QueueStatusDto {
	switch (laneId) {
		case "WAITING":
			return "WAITING";
		case "IN_SERVICE":
			return "IN_SERVICE";
		case "ON_HOLD":
			return "ON_HOLD";
		case "COMPLETED":
			return "COMPLETED";
	}
}

export function getEntryTypeLabel(entryType: QueueEntryTypeDto): string {
	switch (entryType) {
		case "APPOINTMENT":
			return "มีนัดหมาย";
		case "WALK_IN":
			return "มาโดยไม่นัด";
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

export function getPriorityImpactDescription(
	priority: QueuePriorityLevelDto,
): string {
	switch (priority) {
		case "NORMAL":
			return "จัดลำดับคิวตามเวลามาถึงหลังเคสด่วนและเคสฉุกเฉิน";
		case "URGENT":
			return "จัดแทรกลำดับก่อนคิวปกติ เพื่อลดระยะเวลารอสำหรับสัตว์ที่มีอาการเร่งด่วน";
		case "EMERGENCY":
			return "จัดอันดับบนสุดของคอลัมน์รอเรียกทันที สำหรับเคสวิกฤตหรือฉุกเฉินเร่งด่วน";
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
): "warning" | "info" | "success" | "negative" | "ghost" {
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

export function getNextPrimaryAction(status: QueueStatusDto): {
	targetStatus: QueueStatusDto;
	label: string;
} | null {
	switch (status) {
		case "WAITING":
			return { targetStatus: "IN_SERVICE", label: "ส่งเข้าตรวจ" };
		case "ON_HOLD":
		case "IN_SERVICE":
			return { targetStatus: "COMPLETED", label: "ปิดเคส" };
		case "CANCELLED":
			return { targetStatus: "WAITING", label: "กลับเข้าคิว" };
		case "COMPLETED":
			return null;
	}
}

export function getSecondaryTransitions(
	status: QueueStatusDto,
): readonly QueueStatusDto[] {
	switch (status) {
		case "WAITING":
			return ["IN_SERVICE", "ON_HOLD", "CANCELLED"];
		case "IN_SERVICE":
			return ["ON_HOLD", "WAITING", "COMPLETED"];
		case "ON_HOLD":
			return ["IN_SERVICE", "WAITING", "COMPLETED", "CANCELLED"];
		case "COMPLETED":
			return ["IN_SERVICE"];
		case "CANCELLED":
			return ["WAITING"];
	}
}

export function getQueueTransitionActionLabel(
	targetStatus: QueueStatusDto,
	currentStatus?: QueueStatusDto,
): string {
	switch (targetStatus) {
		case "IN_SERVICE":
			if (currentStatus === "COMPLETED") {
				return "นำกลับเข้าห้องตรวจอีกครั้ง";
			}
			return "ส่งเข้าตรวจ";
		case "ON_HOLD":
			if (currentStatus === "IN_SERVICE") {
				return "รอผลตรวจ";
			}
			return "พักคิวรอผลตรวจ";
		case "WAITING":
			if (currentStatus === "CANCELLED") {
				return "กู้คืนกลับเข้าคิวรอ";
			}
			return "กลับเข้าคิวรอ";
		case "COMPLETED":
			return "ปิดเคส";
		case "CANCELLED":
			return "ยกเลิกคิว";
	}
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

export function getEncounterStatusMeta(status: EncounterStatusDto): {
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

export function getAppointmentServicesTotalMinutes(
	services: readonly QueueServiceSnapshotDto[],
): number {
	return services.reduce((sum, item) => sum + item.durationMinutes, 0);
}

export function computeEstimatedQueuePosition(
	entries: readonly QueueEntryDto[],
	priorityLevel: QueuePriorityLevelDto,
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

export function computeVetWorkloads(
	vets: readonly QueueVetSummaryDto[],
	queueEntries: readonly QueueEntryDto[],
): readonly VetWorkloadView[] {
	return vets.map((vet) => {
		let inServiceCount = 0;
		let waitingCount = 0;

		for (const item of queueEntries) {
			if (item.veterinarianId !== vet.employeeId) continue;
			if (item.queueStatus === "IN_SERVICE") {
				inServiceCount += 1;
			} else if (item.queueStatus === "WAITING") {
				waitingCount += 1;
			}
		}

		const statusLabel =
			inServiceCount > 0 ? `กำลังตรวจ ${inServiceCount}` : "ห้องตรวจว่าง";
		const queueLabel = waitingCount > 0 ? `รอ ${waitingCount} เคส` : "ไม่มีคิวรอ";

		return {
			...vet,
			inServiceCount,
			waitingCount,
			workloadSummary: `${statusLabel} · ${queueLabel}`,
		};
	});
}

export interface QueueSummaryMetrics {
	readonly waitingCount: number;
	readonly priorityWaitingCount: number;
	readonly inServiceCount: number;
	readonly onHoldCount: number;
	readonly activeTotalCount: number;
	readonly emergencyActiveCount: number;
	readonly urgentActiveCount: number;
}

/**
 * Aggregates live active queue counts and urgency load in a single pass.
 */
export function computeQueueSummaryMetrics(
	queueEntries: readonly QueueEntryDto[],
): QueueSummaryMetrics {
	let waitingCount = 0;
	let priorityWaitingCount = 0;
	let inServiceCount = 0;
	let onHoldCount = 0;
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
		} else if (entry.queueStatus === "IN_SERVICE") {
			inServiceCount += 1;
			isActiveEntry = true;
		} else if (entry.queueStatus === "ON_HOLD") {
			onHoldCount += 1;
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

	return {
		waitingCount,
		priorityWaitingCount,
		inServiceCount,
		onHoldCount,
		activeTotalCount: waitingCount + inServiceCount + onHoldCount,
		emergencyActiveCount,
		urgentActiveCount,
	};
}
