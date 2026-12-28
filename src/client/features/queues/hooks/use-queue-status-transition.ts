import { useCallback } from "react";
import { useQueueOverlayContext } from "#/client/features/queues/contexts/queue-overlay.context";
import { toast } from "#/client/shared/shadcn/components/ui/toast";
import type { QueueStatusDto } from "#/shared/schemas/queues/queue-enums.schema";
import type { QueueEntryDto } from "#/shared/schemas/queues/queue-responses.schema";
import { useQueueActions } from "./use-queues";

export function useQueueStatusTransition() {
	const { transitionQueueStatus, isTransitioningStatus } = useQueueActions();
	const { openAssignVetDialog, openCancelQueueDialog, openCloseQueueDialog } =
		useQueueOverlayContext();

	const requestTransition = useCallback(
		async (entry: QueueEntryDto, targetStatus: QueueStatusDto) => {
			if (targetStatus === entry.queueStatus) return;

			if (
				entry.queueStatus === "IN_SERVICE" &&
				(targetStatus === "ON_HOLD" || targetStatus === "COMPLETED")
			) {
				toast.add({
					title: "ต้องยืนยันจากหน้าเวชระเบียนก่อน",
					description: 'กรุณากด "เปิดเวชระเบียน" เพื่อยืนยันผลตรวจหรือลงนามปิดเคส',
					type: "warning",
				});
				return;
			}

			if (targetStatus === "IN_SERVICE" && entry.veterinarianId === null) {
				openAssignVetDialog(entry.queueEntryId, {
					autoMoveToInService: true,
				});
				return;
			}

			if (targetStatus === "COMPLETED") {
				openCloseQueueDialog(entry.queueEntryId);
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
		[
			openAssignVetDialog,
			openCancelQueueDialog,
			openCloseQueueDialog,
			transitionQueueStatus,
		],
	);

	return {
		requestTransition,
		isTransitioningStatus,
	};
}
