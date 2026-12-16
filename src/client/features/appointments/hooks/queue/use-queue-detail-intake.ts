import { useCallback } from "react";
import { useQueueDetailContext } from "#/client/features/appointments/contexts/queue/queue-detail.context";
import { useQueueOverlayContext } from "#/client/features/appointments/contexts/queue/queue-overlay.context";
import { getEncounterStatusMeta } from "#/client/features/appointments/helpers/queue/queue-status.helper";
import { formatThaiTimeLabel } from "#/client/features/appointments/helpers/queue/queue-time.helper";
import { useQueueBoardData } from "./use-queues";

export function useQueueDetailIntake() {
	const { selectedEntry } = useQueueDetailContext();
	const { openAssignVetDialog } = useQueueOverlayContext();
	const { getVetDisplayName, vetsById } = useQueueBoardData();

	const vet =
		selectedEntry?.veterinarianId !== null &&
		selectedEntry?.veterinarianId !== undefined
			? (vetsById.get(selectedEntry.veterinarianId) ?? null)
			: null;

	const canAssignVet =
		selectedEntry !== null &&
		selectedEntry.queueStatus !== "COMPLETED" &&
		selectedEntry.queueStatus !== "CANCELLED";

	const handleOpenAssignVet = useCallback(() => {
		if (!selectedEntry || !canAssignVet) return;
		openAssignVetDialog(selectedEntry.queueEntryId, {
			autoMoveToInService: false,
		});
	}, [canAssignVet, openAssignVetDialog, selectedEntry]);

	const encounterMeta = selectedEntry?.linkedEncounter
		? getEncounterStatusMeta(selectedEntry.linkedEncounter.encounterStatus)
		: null;

	return {
		selectedEntry,
		vetDisplayName: selectedEntry
			? getVetDisplayName(selectedEntry.veterinarianId)
			: "ยังไม่ระบุหมอ",
		vetLicenseNumber: vet?.licenseNumber ?? null,
		hasUnassignedVet: selectedEntry?.veterinarianId === null,
		canAssignVet,
		handleOpenAssignVet,
		encounterMeta,
		encounterStartedLabel: selectedEntry?.linkedEncounter
			? formatThaiTimeLabel(selectedEntry.linkedEncounter.startedAt)
			: null,
		encounterClosedLabel: selectedEntry?.linkedEncounter?.closedAt
			? formatThaiTimeLabel(selectedEntry.linkedEncounter.closedAt)
			: null,
	};
}
