import { useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect } from "react";
import { useReceiveEncounterFromQueueMutation } from "#/client/caches/encounters/mutates/receive-encounter-from-queue.mutate";
import { useQueueOverlayContext } from "#/client/features/queues/contexts/queue-overlay.context";
import { parseSelectVetId } from "#/client/features/queues/helpers/queue-form-mapper.helper";
import { assignVetFormSchema } from "#/client/features/queues/models/queue-forms.model";
import { useAppForm } from "#/client/shared/components/app-form";
import { useQueueActions, useQueueBoardData } from "./use-queues";

export function useAssignVetDialog() {
	const navigate = useNavigate();
	const { assignVetTarget, closeAssignVetDialog } = useQueueOverlayContext();
	const { queueEntriesById, vetWorkloads } = useQueueBoardData();
	const {
		transitionQueueStatus,
		isTransitioningStatus,
		updateQueueEntry,
		isUpdatingEntry,
	} = useQueueActions();
	const receiveEncounterMutation = useReceiveEncounterFromQueueMutation();

	const targetEntry = assignVetTarget
		? (queueEntriesById.get(assignVetTarget.queueEntryId) ?? null)
		: null;
	const autoMoveToInService = assignVetTarget?.autoMoveToInService ?? false;
	const openOpdAfterAssign = assignVetTarget?.openOpdAfterAssign ?? false;
	const isPending =
		isTransitioningStatus ||
		isUpdatingEntry ||
		receiveEncounterMutation.isPending;

	const form = useAppForm({
		defaultValues: {
			veterinarianId: "",
		},
		validators: {
			onSubmit: assignVetFormSchema,
		},
		onSubmit: async ({ value }) => {
			if (!targetEntry) return;
			const veterinarianId = parseSelectVetId(value.veterinarianId);
			if (veterinarianId === null) return;

			if (openOpdAfterAssign) {
				const result = await receiveEncounterMutation.mutateAsync({
					queueEntryId: targetEntry.queueEntryId,
					veterinarianId,
				});
				closeAssignVetDialog();
				await navigate({
					to: "/encounters/$encounterId",
					params: { encounterId: String(result.encounter.encounterId) },
				});
				return;
			}

			if (autoMoveToInService) {
				await transitionQueueStatus({
					queueEntryId: targetEntry.queueEntryId,
					targetStatus: "IN_SERVICE",
					veterinarianId,
				});
			} else {
				await updateQueueEntry({
					queueEntryId: targetEntry.queueEntryId,
					priorityLevel: targetEntry.priorityLevel,
					veterinarianId,
					visitReason: targetEntry.visitReason,
					notes: targetEntry.notes,
				});
			}
			closeAssignVetDialog();
		},
	});

	const open = assignVetTarget !== null && targetEntry !== null;

	useEffect(() => {
		if (open && targetEntry) {
			form.reset({
				veterinarianId: targetEntry.veterinarianId
					? String(targetEntry.veterinarianId)
					: "",
			});
			return;
		}
		if (!open) {
			form.reset({ veterinarianId: "" });
		}
	}, [form, open, targetEntry]);

	const handleOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (isPending && !nextOpen) return;
			if (!nextOpen) {
				closeAssignVetDialog();
			}
		},
		[closeAssignVetDialog, isPending],
	);

	return {
		open,
		targetEntry,
		autoMoveToInService,
		vetWorkloads,
		form,
		isPending,
		handleOpenChange,
		closeAssignVetDialog,
	};
}
