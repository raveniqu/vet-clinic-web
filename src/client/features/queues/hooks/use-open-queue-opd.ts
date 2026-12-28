import { useNavigate } from "@tanstack/react-router";
import { useCallback } from "react";
import { useReceiveEncounterFromQueueMutation } from "#/client/caches/encounters/mutates/receive-encounter-from-queue.mutate";
import { useQueueOverlayContext } from "#/client/features/queues/contexts/queue-overlay.context";
import type { QueueEntryDto } from "#/shared/schemas/queues/queue-responses.schema";

export function useOpenQueueOpd() {
	const navigate = useNavigate();
	const { openAssignVetDialog } = useQueueOverlayContext();
	const receiveEncounterMutation = useReceiveEncounterFromQueueMutation();

	const openOpd = useCallback(
		async (entry: QueueEntryDto) => {
			if (entry.linkedEncounter) {
				await navigate({
					to: "/encounters/$encounterId",
					params: { encounterId: String(entry.linkedEncounter.encounterId) },
				});
				return;
			}

			if (entry.veterinarianId === null) {
				openAssignVetDialog(entry.queueEntryId, {
					autoMoveToInService: true,
					openOpdAfterAssign: true,
				});
				return;
			}

			const result = await receiveEncounterMutation.mutateAsync({
				queueEntryId: entry.queueEntryId,
				veterinarianId: entry.veterinarianId,
			});
			await navigate({
				to: "/encounters/$encounterId",
				params: { encounterId: String(result.encounter.encounterId) },
			});
		},
		[navigate, openAssignVetDialog, receiveEncounterMutation],
	);

	return {
		openOpd,
		isOpeningOpd: receiveEncounterMutation.isPending,
	};
}
