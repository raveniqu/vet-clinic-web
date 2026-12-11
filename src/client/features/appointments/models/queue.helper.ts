import type {
	QueuePriorityLevelDto,
	QueueStatusDto,
} from "#/shared/schemas/queues.schema";
import type { QueueEntryItem, QueueLaneId } from "./queue.model";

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

const THAI_TIME_FORMATTER = new Intl.DateTimeFormat("th-TH", {
	hour: "2-digit",
	minute: "2-digit",
	hour12: false,
});

const PRIORITY_SORT_WEIGHT: Record<QueuePriorityLevelDto, number> = {
	EMERGENCY: 0,
	URGENT: 1,
	NORMAL: 2,
};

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

export function getSecondaryTransitions(
	status: QueueStatusDto,
): readonly QueueStatusDto[] {
	switch (status) {
		case "WAITING":
			return ["IN_SERVICE", "CANCELLED"];
		case "IN_SERVICE":
			return ["ON_HOLD", "WAITING", "COMPLETED"];
		case "ON_HOLD":
			return ["IN_SERVICE", "WAITING", "COMPLETED"];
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
			return "พักคิวชั่วคราว";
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

export function getNextPrimaryAction(status: QueueStatusDto): {
	targetStatus: QueueStatusDto;
	label: string;
} | null {
	switch (status) {
		case "WAITING":
			return { targetStatus: "IN_SERVICE", label: "ส่งเข้าตรวจ" };
		case "IN_SERVICE":
			return { targetStatus: "COMPLETED", label: "เสร็จสิ้น" };
		case "ON_HOLD":
			return { targetStatus: "COMPLETED", label: "ปิดเคส" };
		case "CANCELLED":
			return { targetStatus: "COMPLETED", label: "ยืนยัน" };
		case "COMPLETED":
			return null;
	}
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
