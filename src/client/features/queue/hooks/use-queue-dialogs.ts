import type { SubmitEvent } from "react";
import { useCallback, useMemo, useRef, useState } from "react";
import { useQueueBoardContext } from "#/client/features/queue/contexts/queue-board.context";
import {
	MOCK_CANCEL_REASON_PRESETS,
	MOCK_QUEUE_VETS,
} from "#/client/features/queue/hooks/use-queue-data.mock";

export function useAssignVetDialog() {
	const {
		pendingAssignVetTarget,
		queueEntries,
		closeAssignVetDialog,
		confirmAssignVetAndMove,
	} = useQueueBoardContext();

	const [prevTargetId, setPrevTargetId] = useState<number | null>(null);
	const [selectedVetId, setSelectedVetId] = useState<string>(
		String(MOCK_QUEUE_VETS[0]?.veterinarianId ?? ""),
	);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	const currentTargetId = pendingAssignVetTarget?.queueEntryId ?? null;
	if (prevTargetId !== currentTargetId) {
		setPrevTargetId(currentTargetId);
		setSelectedVetId(String(MOCK_QUEUE_VETS[0]?.veterinarianId ?? ""));
		setErrorMessage(null);
	}

	const targetEntry = useMemo(
		() =>
			currentTargetId === null
				? null
				: (queueEntries.find((item) => item.queueEntryId === currentTargetId) ??
					null),
		[currentTargetId, queueEntries],
	);

	const handleSubmit = useCallback(
		(event: SubmitEvent<HTMLFormElement>) => {
			event.preventDefault();
			if (!selectedVetId) {
				setErrorMessage("กรุณาเลือกสัตวแพทย์ผู้รับผิดชอบก่อนส่งเข้าห้องตรวจ");
				return;
			}
			confirmAssignVetAndMove(Number(selectedVetId));
		},
		[confirmAssignVetAndMove, selectedVetId],
	);

	return {
		isOpen: pendingAssignVetTarget !== null,
		targetEntryLabel: targetEntry
			? `${targetEntry.queueNumber} · ${targetEntry.petName} (${targetEntry.ownerName})`
			: "",
		vets: MOCK_QUEUE_VETS,
		selectedVetId,
		setSelectedVetId: (value: string) => {
			setSelectedVetId(value);
			setErrorMessage(null);
		},
		errorMessage,
		handleOpenChange: (open: boolean) => {
			if (!open) closeAssignVetDialog();
		},
		handleClose: closeAssignVetDialog,
		handleSubmit,
	};
}

export function useCancelQueueDialog() {
	const { pendingCancelTarget, closeCancelDialog, confirmCancelAction } =
		useQueueBoardContext();

	const [prevTargetKey, setPrevTargetKey] = useState<string | null>(null);
	const [reason, setReason] = useState("");
	const [errorMessage, setErrorMessage] = useState<string | null>(null);
	const reasonTextareaRef = useRef<HTMLTextAreaElement>(null);

	const currentKey = pendingCancelTarget
		? `${pendingCancelTarget.mode}:${pendingCancelTarget.targetId}`
		: null;
	if (prevTargetKey !== currentKey) {
		setPrevTargetKey(currentKey);
		setReason("");
		setErrorMessage(null);
	}

	const isNoShowMode = pendingCancelTarget?.mode === "APPOINTMENT_NO_SHOW";

	const handleSelectPreset = useCallback((preset: string) => {
		setReason(preset);
		setErrorMessage(null);
	}, []);

	const handleSubmit = useCallback(
		(event: SubmitEvent<HTMLFormElement>) => {
			event.preventDefault();
			if (reason.trim().length === 0) {
				setErrorMessage("กรุณาระบุเหตุผลประกอบการดำเนินการ");
				reasonTextareaRef.current?.focus();
				return;
			}
			confirmCancelAction(reason);
		},
		[confirmCancelAction, reason],
	);

	return {
		isOpen: pendingCancelTarget !== null,
		isNoShowMode,
		title: isNoShowMode ? "ยืนยันบันทึกไม่มาตามนัด (No-Show)" : "ยืนยันยกเลิกคิว",
		description: isNoShowMode
			? `ระบุหมายเหตุกรณีเจ้าของไม่มาตามนัดสำหรับ ${pendingCancelTarget?.titleLabel ?? ""}`
			: `ระบุสาเหตุการยกเลิกคิว ${pendingCancelTarget?.titleLabel ?? ""} เพื่อเก็บเป็นประวัติประจำวัน`,
		confirmLabel: isNoShowMode ? "บันทึกไม่มาตามนัด" : "ยืนยันยกเลิกคิว",
		presets: isNoShowMode
			? ["เลยเวลานัดเกิน 30 นาทีและติดต่อไม่ได้", "เจ้าของแจ้งภายหลังว่าไม่สะดวกมาแล้ว"]
			: MOCK_CANCEL_REASON_PRESETS,
		reason,
		setReason: (val: string) => {
			setReason(val);
			setErrorMessage(null);
		},
		errorMessage,
		reasonTextareaRef,
		handleSelectPreset,
		handleOpenChange: (open: boolean) => {
			if (!open) closeCancelDialog();
		},
		handleClose: closeCancelDialog,
		handleSubmit,
	};
}
