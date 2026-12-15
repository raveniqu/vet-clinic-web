import { useNavigate } from "@tanstack/react-router";
import { useCallback, useMemo } from "react";
import { useQueueDetailContext } from "#/client/features/appointments/contexts/queue/queue-detail.context";
import { isSyntheticMockPet } from "#/client/features/appointments/helpers/mock-patient-guard.helper";
import {
	getEntryTypeLabel,
	getNextPrimaryAction,
	getQueueTransitionActionLabel,
	getSecondaryTransitions,
} from "#/client/features/appointments/helpers/queue/queue-status.helper";
import { useClipboardCopy } from "#/client/shared/hooks/use-clipboard-copy";
import { toast } from "#/client/shared/shadcn/components/ui/toast";
import type { QueueStatusDto } from "#/shared/schemas/queues/queue-enums.schema";
import { useQueueStatusTransition } from "./use-queue-status-transition";
import { useQueueActions } from "./use-queues";

export function useQueueDetailFooter() {
	const navigate = useNavigate();
	const {
		selectedEntry,
		mode,
		enterEditMode,
		requestExitEditMode,
		requestCloseSheet,
	} = useQueueDetailContext();
	const { requestTransition, isTransitioningStatus } =
		useQueueStatusTransition();
	const { isUpdatingEntry } = useQueueActions();
	const { copyValue } = useClipboardCopy<"queueNumber">();

	const isEditMode = mode === "EDIT";
	const canEdit =
		selectedEntry !== null &&
		selectedEntry.queueStatus !== "COMPLETED" &&
		selectedEntry.queueStatus !== "CANCELLED";

	const primaryTransition = useMemo(
		() =>
			selectedEntry ? getNextPrimaryAction(selectedEntry.queueStatus) : null,
		[selectedEntry],
	);

	const secondaryTransitions = useMemo(
		() =>
			selectedEntry
				? getSecondaryTransitions(selectedEntry.queueStatus).map((status) => ({
						status,
						label: getQueueTransitionActionLabel(
							status,
							selectedEntry.queueStatus,
						),
						isDestructive: status === "CANCELLED",
					}))
				: [],
		[selectedEntry],
	);

	const handlePrimaryTransition = useCallback(() => {
		if (!selectedEntry || !primaryTransition) return;
		void requestTransition(selectedEntry, primaryTransition.targetStatus);
	}, [primaryTransition, requestTransition, selectedEntry]);

	const handleSelectTransition = useCallback(
		(status: QueueStatusDto) => {
			if (!selectedEntry) return;
			void requestTransition(selectedEntry, status);
		},
		[requestTransition, selectedEntry],
	);

	const handleCopyQueueNumber = useCallback(() => {
		if (!selectedEntry) return;
		void copyValue("queueNumber", selectedEntry.queueNumber).then(() => {
			toast.add({
				description: `คัดลอกรหัสคิว ${selectedEntry.queueNumber} แล้ว`,
				type: "success",
			});
		});
	}, [copyValue, selectedEntry]);

	const hasKnownPetProfile = Boolean(
		selectedEntry &&
			selectedEntry.petId > 0 &&
			!isSyntheticMockPet({
				petId: selectedEntry.petId,
				petCode: selectedEntry.petCode,
			}),
	);

	const handleOpenPetProfile = useCallback(() => {
		if (!selectedEntry || !hasKnownPetProfile) return;
		requestCloseSheet();
		void navigate({
			to: "/pets/$petId",
			params: { petId: String(selectedEntry.petId) },
		});
	}, [hasKnownPetProfile, navigate, requestCloseSheet, selectedEntry]);

	const hasOverflowMenuItems = Boolean(selectedEntry);

	return {
		isEditMode,
		canEdit,
		queueNumber: selectedEntry?.queueNumber ?? "",
		entryTypeLabel: selectedEntry
			? getEntryTypeLabel(selectedEntry.entryType)
			: "",
		petName: selectedEntry?.petName ?? "",
		hasKnownPetProfile,
		hasOverflowMenuItems,
		primaryTransition,
		secondaryTransitions,
		isPendingAction: isUpdatingEntry || isTransitioningStatus,
		enterEditMode,
		handlePrimaryTransition,
		handleSelectTransition,
		handleCopyQueueNumber,
		handleOpenPetProfile,
		handleCloseSheet: requestCloseSheet,
		handleCancelEdit: requestExitEditMode,
	};
}
