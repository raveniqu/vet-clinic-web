import { useNavigate } from "@tanstack/react-router";
import { useCallback } from "react";
import { useReceiveEncounterFromQueueMutation } from "#/client/caches/encounters/mutates/receive-encounter-from-queue.mutate";
import type { QueueEntryDto } from "#/shared/schemas/queues/queue-responses.schema";

export function useOpenQueueOpd() {
	const navigate = useNavigate();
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

			const result = await receiveEncounterMutation.mutateAsync({
				queueEntryId: entry.queueEntryId,
			});
			await navigate({
				to: "/encounters/$encounterId",
				params: { encounterId: String(result.encounter.encounterId) },
			});
		},
		[navigate, receiveEncounterMutation],
	);

	return {
		openOpd,
		isOpeningOpd: receiveEncounterMutation.isPending,
	};
}
