import type { AppointmentItemDto } from "#/shared/schemas/appointments.schema";
import type {
	PetReproductiveStatusDto,
	PetSexDto,
	PetTemperamentDto,
} from "#/shared/schemas/pets.schema";
import type {
	QueueEntryItemDto,
	QueueEntryTypeDto,
	QueuePriorityLevelDto,
	QueueStatusDto,
} from "#/shared/schemas/queues.schema";
import type {
	QueueAppointmentContext,
	QueueEntryItem,
	QueueLaneId,
} from "./queue.model";

export function mapQueueEntryToViewItem(
	dto: QueueEntryItemDto,
	appointmentsById: ReadonlyMap<number, AppointmentItemDto>,
): QueueEntryItem {
	const matched =
		dto.appointmentId !== null
			? (appointmentsById.get(dto.appointmentId) ?? null)
			: null;
	const appointmentDetails: QueueAppointmentContext | null = matched
		? {
				appointmentId: matched.appointmentId,
				appointmentNumber: matched.appointmentNumber,
				appointmentType: matched.appointmentType,
				scheduledStartAt: matched.scheduledStartAt,
				scheduledEndAt: matched.scheduledEndAt,
				bookingChannel: matched.bookingChannel,
				internalNotes: matched.internalNotes,
				services: matched.services,
			}
		: null;

	return {
		queueEntryId: dto.queueEntryId,
		queueDate: dto.queueDate,
		queueNumber: dto.queueNumber,
		sequenceNumber: dto.sequenceNumber,
		entryType: dto.entryType,
		appointmentId: dto.appointmentId,
		appointmentNumber: dto.appointmentNumber,
		appointmentType: dto.appointmentType,
		appointmentDetails,
		ownerId: dto.ownerId,
		ownerCode: dto.ownerCode,
		ownerName: dto.ownerName,
		ownerContact: dto.ownerPhone,
		petId: dto.petId,
		petCode: dto.petCode,
		petName: dto.petName,
		speciesName: dto.speciesName,
		speciesGroup: dto.speciesGroup,
		breedName: dto.breedName,
		petDemographics: dto.petDemographics,
		clinicalSafety: dto.clinicalSafety,
		registrationCompleteness: dto.registrationCompleteness,
		veterinarianId: dto.veterinarianId,
		priorityLevel: dto.priorityLevel,
		visitReason: dto.visitReason,
		queueStatus: dto.queueStatus,
		arrivedAt: dto.arrivedAt,
		serviceStartedAt: dto.serviceStartedAt,
		completedAt: dto.completedAt,
		notes: dto.notes,
		cancellationReason: dto.cancellationReason,
		linkedEncounter: dto.linkedEncounter,
		createdAt: dto.createdAt,
		createdByName: dto.createdByName,
		updatedAt: dto.updatedAt,
		updatedByName: dto.updatedByName,
	};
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

export function getTemperamentMeta(temperament: PetTemperamentDto): {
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

export function getPetSexLabel(sex: PetSexDto): string {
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
	status: PetReproductiveStatusDto,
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
