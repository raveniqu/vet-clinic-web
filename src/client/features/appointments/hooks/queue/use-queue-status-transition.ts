import { useCallback } from "react";
import { useQueueOverlayContext } from "#/client/features/appointments/contexts/queue/queue-overlay.context";
import type { QueueStatusDto } from "#/shared/schemas/queues/queue-enums.schema";
import type { QueueEntryDto } from "#/shared/schemas/queues/queue-responses.schema";
import { useQueueActions } from "./use-queues";

export function useQueueStatusTransition() {
	const { transitionQueueStatus, isTransitioningStatus } = useQueueActions();
	const { openAssignVetDialog, openCancelQueueDialog } =
		useQueueOverlayContext();

	const requestTransition = useCallback(
		async (entry: QueueEntryDto, targetStatus: QueueStatusDto) => {
			if (targetStatus === entry.queueStatus) return;

			if (targetStatus === "IN_SERVICE" && entry.veterinarianId === null) {
				openAssignVetDialog(entry.queueEntryId, {
					autoMoveToInService: true,
				});
				return;
			}

			if (targetStatus === "CANCELLED") {
				openCancelQueueDialog(entry.queueEntryId);
				return;
			}

			await transitionQueueStatus({
				queueEntryId: entry.queueEntryId,
				targetStatus,
			});
		},
		[openAssignVetDialog, openCancelQueueDialog, transitionQueueStatus],
	);

	return {
		requestTransition,
		isTransitioningStatus,
	};
}
