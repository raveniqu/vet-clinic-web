import type { ChangeEvent } from "react";
import { useCallback, useMemo } from "react";
import { useQueueBoardContext } from "#/client/features/queue/contexts/queue-board.context";
import { useWalkInContext } from "#/client/features/queue/contexts/walk-in.context";
import { MOCK_VISIT_REASON_PRESETS } from "#/client/features/queue/hooks/use-queue-data.mock";
import { computeEstimatedQueuePosition } from "#/client/features/queue/models/queue.helpers";
import type { QueuePriorityLevel } from "#/client/features/queue/models/queue.model";

export function useWalkInIntakeSection() {
	const { queueEntries } = useQueueBoardContext();
	const {
		isCard2Unlocked,
		card2LockReason,
		nextQueueNumber,
		queueValues,
		queueErrors,
		updateQueueField,
		setPriorityLevel,
		toggleVisitReasonPreset,
		vetOptions,
		visitReasonRef,
	} = useWalkInContext();

	const lockBannerMessage = useMemo(() => {
		switch (card2LockReason) {
			case "NO_PET":
				return "กรุณาเลือกสัตว์เลี้ยงหรือกด '+ ลูกค้าใหม่' ในข้อ 1 ด้านบน เพื่อปลดล็อกส่วนนี้ทันที";
			case "HAS_APPOINTMENT":
				return "สัตว์ตัวนี้มีนัดหมายวันนี้ — กด 'เช็คอินตามนัดเลย' หรือเลือก 'เปิดเป็นคิว Walk-in แยกแทน' ในข้อ 1";
			case "IN_QUEUE":
				return "สัตว์ตัวนี้อยู่ในคิววันนี้แล้ว จึงไม่สามารถเปิดคิว Walk-in ซ้ำได้";
			case "UNAVAILABLE":
				return "สัตว์ตัวนี้ไม่สามารถเปิดคิวรับบริการได้ กรุณาเลือกสัตว์เลี้ยงตัวอื่นในข้อ 1";
			default:
				return null;
		}
	}, [card2LockReason]);

	const priorityImpactDescription = useMemo(() => {
		if (!isCard2Unlocked) {
			return "เคสเร่งด่วนและฉุกเฉินจะถูกจัดลำดับขึ้นต้นคิวรอเรียกโดยอัตโนมัติ";
		}
		if (
			queueValues.priorityLevel === "EMERGENCY" &&
			queueValues.callImmediately
		) {
			return `เคสฉุกเฉิน (${nextQueueNumber}) จะถูกส่งเข้าคอลัมน์ 'กำลังเรียกคิว' ทันทีที่ออกบัตรคิว`;
		}
		const { waitingRank, totalWaitingAfterAdd } = computeEstimatedQueuePosition(
			queueEntries,
			queueValues.priorityLevel,
		);
		if (queueValues.priorityLevel === "EMERGENCY") {
			return `ถูกดันขึ้นบนสุดของคอลัมน์รอเรียกคิว (ประมาณลำดับที่ ${waitingRank} จาก ${totalWaitingAfterAdd} คิว)`;
		}
		if (queueValues.priorityLevel === "URGENT") {
			return `แทรกขึ้นก่อนคิวปกติในคอลัมน์รอเรียกคิว (ประมาณลำดับที่ ${waitingRank} จาก ${totalWaitingAfterAdd} คิว)`;
		}
		return `ต่อท้ายตามเวลาที่มาถึงในคอลัมน์รอเรียกคิว (ลำดับที่ ${waitingRank} จาก ${totalWaitingAfterAdd} คิว)`;
	}, [
		isCard2Unlocked,
		nextQueueNumber,
		queueEntries,
		queueValues.callImmediately,
		queueValues.priorityLevel,
	]);

	const activePresetSet = useMemo(() => {
		const parts = queueValues.visitReason
			.split(/,\s*/)
			.map((item) => item.trim())
			.filter((item) => item.length > 0);
		return new Set(parts);
	}, [queueValues.visitReason]);

	const handlePriorityChange = useCallback(
		(values: string[]) => {
			if (!isCard2Unlocked) return;
			const next = values[0];
			if (next === "NORMAL" || next === "URGENT" || next === "EMERGENCY") {
				setPriorityLevel(next as QueuePriorityLevel);
			}
		},
		[isCard2Unlocked, setPriorityLevel],
	);

	const handleCallImmediatelyChange = useCallback(
		(checked: boolean) => {
			if (!isCard2Unlocked) return;
			updateQueueField("callImmediately", checked);
		},
		[isCard2Unlocked, updateQueueField],
	);

	const handleVisitReasonChange = useCallback(
		(event: ChangeEvent<HTMLTextAreaElement>) => {
			updateQueueField("visitReason", event.target.value);
		},
		[updateQueueField],
	);

	const handleVetChange = useCallback(
		(value: string | null) => {
			updateQueueField("veterinarianId", value ?? "UNASSIGNED");
		},
		[updateQueueField],
	);

	const handleNotesChange = useCallback(
		(event: ChangeEvent<HTMLTextAreaElement>) => {
			updateQueueField("notes", event.target.value);
		},
		[updateQueueField],
	);

	return {
		isCard2Unlocked,
		lockBannerMessage,
		nextQueueNumber,
		priorityLevel: queueValues.priorityLevel,
		isEmergencySelected: queueValues.priorityLevel === "EMERGENCY",
		callImmediately: queueValues.callImmediately,
		priorityImpactDescription,
		visitReason: queueValues.visitReason,
		visitReasonError: queueErrors.visitReason,
		visitReasonRef,
		visitReasonPresets: MOCK_VISIT_REASON_PRESETS,
		activePresetSet,
		veterinarianId: queueValues.veterinarianId,
		vetOptions,
		notes: queueValues.notes,
		handlePriorityChange,
		handleCallImmediatelyChange,
		toggleVisitReasonPreset,
		handleVisitReasonChange,
		handleVetChange,
		handleNotesChange,
	};
}
