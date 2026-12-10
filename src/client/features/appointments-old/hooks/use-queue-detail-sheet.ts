import { useNavigate } from "@tanstack/react-router";
import { useCallback, useMemo } from "react";
import { useQueueDetailContext } from "#/client/features/appointments-old/contexts/queue-detail.context";
import {
	getEntryTypeLabel,
	getNextPrimaryAction,
	getQueueTransitionActionLabel,
	getSecondaryTransitions,
} from "#/client/features/appointments-old/models/queue.helpers";
import type { QueueStatus } from "#/client/features/appointments-old/models/queue.model";
import { toast } from "#/client/shared/shadcn/components/ui/toast";

export function useQueueDetailSheet() {
	const {
		entry,
		mode,
		isTerminalStatus,
		pendingDiscardAction,
		requestCloseSheet,
		confirmDiscardChanges,
		cancelDiscardDialog,
	} = useQueueDetailContext();

	const handleOpenChange = useCallback(
		(open: boolean) => {
			if (!open) {
				requestCloseSheet();
			}
		},
		[requestCloseSheet],
	);

	const discardDialogTitle =
		pendingDiscardAction === "CLOSE_SHEET"
			? "ละทิ้งการแก้ไขและปิดหน้าต่าง?"
			: "ละทิ้งการแก้ไขที่ยังไม่บันทึก?";

	const discardDialogDescription =
		"คุณมีการปรับแก้ไขข้อมูลคิวนี้ค้างไว้ หากดำเนินการต่อ ข้อมูลที่แก้ไขไว้จะไม่ถูกบันทึก";

	return {
		isOpen: entry !== null,
		hasEntry: entry !== null,
		isEditMode: mode === "EDIT" && !isTerminalStatus,
		handleOpenChange,
		isDiscardDialogOpen: pendingDiscardAction !== null,
		discardDialogTitle,
		discardDialogDescription,
		handleDiscardDialogOpenChange: (open: boolean) => {
			if (!open) cancelDiscardDialog();
		},
		confirmDiscardChanges,
	};
}

export function useQueueDetailFooter() {
	const navigate = useNavigate();
	const {
		entry,
		mode,
		isTerminalStatus,
		isDirty,
		enterEditMode,
		requestCloseSheet,
		requestExitEditMode,
		triggerStatusTransition,
	} = useQueueDetailContext();

	const primaryTransition = useMemo(() => {
		if (!entry) return null;
		const next = getNextPrimaryAction(entry.queueStatus);
		if (!next) return null;
		return {
			targetStatus: next.targetStatus,
			label: getQueueTransitionActionLabel(
				next.targetStatus,
				entry.queueStatus,
			),
		};
	}, [entry]);

	const secondaryTransitions = useMemo(() => {
		if (!entry) return [];
		return getSecondaryTransitions(entry.queueStatus).map((status) => ({
			status,
			label: getQueueTransitionActionLabel(status, entry.queueStatus),
			isDestructive: status === "CANCELLED",
		}));
	}, [entry]);

	const handlePrimaryTransition = useCallback(() => {
		if (!primaryTransition) return;
		triggerStatusTransition(primaryTransition.targetStatus);
	}, [primaryTransition, triggerStatusTransition]);

	const handleSelectTransition = useCallback(
		(targetStatus: QueueStatus) => {
			triggerStatusTransition(targetStatus);
		},
		[triggerStatusTransition],
	);

	const handleCopyQueueNumber = useCallback(async () => {
		if (!entry) return;
		try {
			await navigator.clipboard.writeText(entry.queueNumber);
			toast.add({
				title: "คัดลอกรหัสคิวแล้ว",
				description: entry.queueNumber,
				type: "success",
			});
		} catch {
			toast.add({
				title: "ไม่สามารถคัดลอกได้อัตโนมัติ",
				description: `รหัสคิว: ${entry.queueNumber}`,
				type: "warning",
			});
		}
	}, [entry]);

	const handleOpenPetProfile = useCallback(() => {
		if (!entry) return;
		void navigate({
			to: "/pets/$petId",
			params: { petId: String(entry.petId) },
		});
	}, [entry, navigate]);

	const hasKnownPetProfile = entry !== null;
	const hasOverflowMenuItems =
		entry !== null &&
		(hasKnownPetProfile ||
			secondaryTransitions.length > 0 ||
			!isTerminalStatus);

	return {
		isEditMode: mode === "EDIT" && !isTerminalStatus,
		canEdit: !isTerminalStatus && mode === "VIEW",
		isDirty,
		queueNumber: entry?.queueNumber ?? "",
		entryTypeLabel: entry ? getEntryTypeLabel(entry.entryType) : "",
		petName: entry?.petName ?? "",
		hasKnownPetProfile,
		hasOverflowMenuItems,
		primaryTransition,
		secondaryTransitions,
		enterEditMode,
		handlePrimaryTransition,
		handleSelectTransition,
		handleCopyQueueNumber,
		handleOpenPetProfile,
		handleCloseSheet: requestCloseSheet,
		handleCancelEdit: requestExitEditMode,
	};
}
