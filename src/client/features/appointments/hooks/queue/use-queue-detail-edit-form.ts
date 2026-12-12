import { useStore } from "@tanstack/react-form";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { useQueueDetailContext } from "#/client/features/appointments/contexts/queue/queue-detail.context";
import { mapDetailEditFormToInput } from "#/client/features/appointments/helpers/queue/queue-form-mapper.helper";
import { getPriorityImpactDescription } from "#/client/features/appointments/helpers/queue/queue-status.helper";
import type { QueueDetailEditFormValues } from "#/client/features/appointments/models/queue/queue-forms.model";
import { queueDetailEditFormSchema } from "#/client/features/appointments/models/queue/queue-forms.model";
import { useAppForm } from "#/client/shared/components/app-form";
import type { QueuePriorityLevelDto } from "#/shared/schemas/queues/queue-enums.schema";
import { useQueueActions, useQueueBoardData } from "./use-queues";

export const QUEUE_DETAIL_EDIT_FORM_ID = "queue-detail-edit-form";

function buildDefaultValues(
	selectedEntry: ReturnType<typeof useQueueDetailContext>["selectedEntry"],
): QueueDetailEditFormValues {
	return {
		priorityLevel: selectedEntry?.priorityLevel ?? "NORMAL",
		veterinarianId:
			selectedEntry?.veterinarianId !== null &&
			selectedEntry?.veterinarianId !== undefined
				? String(selectedEntry.veterinarianId)
				: "UNASSIGNED",
		visitReason: selectedEntry?.visitReason ?? "",
		notes: selectedEntry?.notes ?? "",
	};
}

export function useQueueDetailEditForm() {
	const { selectedEntry, setIsDirty, completeSaveEditMode } =
		useQueueDetailContext();
	const { vetWorkloads } = useQueueBoardData();
	const { updateQueueEntry, isUpdatingEntry } = useQueueActions();

	const form = useAppForm({
		defaultValues: buildDefaultValues(selectedEntry),
		validators: {
			onSubmit: queueDetailEditFormSchema,
		},
		onSubmit: async ({ value }) => {
			if (!selectedEntry) return;
			await updateQueueEntry(
				mapDetailEditFormToInput(selectedEntry.queueEntryId, value),
			);
			completeSaveEditMode();
		},
	});

	const selectedEntryRef = useRef(selectedEntry);
	selectedEntryRef.current = selectedEntry;
	const selectedQueueEntryId = selectedEntry?.queueEntryId ?? null;
	const lastResetEntryIdRef = useRef<number | null>(selectedQueueEntryId);
	useEffect(() => {
		if (lastResetEntryIdRef.current === selectedQueueEntryId) return;
		lastResetEntryIdRef.current = selectedQueueEntryId;
		if (!selectedEntryRef.current) return;
		form.reset(buildDefaultValues(selectedEntryRef.current));
		setIsDirty(false);
	}, [form, selectedQueueEntryId, setIsDirty]);

	const isFormDirty = useStore(form.store, (state) => state.isDirty);
	useEffect(() => {
		setIsDirty(isFormDirty);
	}, [isFormDirty, setIsDirty]);

	const selectedPriority = useStore(
		form.store,
		(state) => state.values.priorityLevel,
	);

	const priorityImpactText = useMemo(
		() => getPriorityImpactDescription(selectedPriority),
		[selectedPriority],
	);

	const vetOptions = useMemo(
		() => [
			{ value: "UNASSIGNED", label: "ยังไม่ระบุหมอ (จัดคิวรอตรวจ)" },
			...vetWorkloads.map((vet) => ({
				value: String(vet.employeeId),
				label: `${vet.shortName} · ${vet.workloadSummary}`,
			})),
		],
		[vetWorkloads],
	);

	const handlePriorityChange = useCallback(
		(nextPriority: QueuePriorityLevelDto) => {
			form.setFieldValue("priorityLevel", nextPriority);
		},
		[form],
	);

	return {
		formId: QUEUE_DETAIL_EDIT_FORM_ID,
		form,
		isPending: isUpdatingEntry,
		selectedPriority,
		priorityImpactText,
		vetOptions,
		handlePriorityChange,
	};
}
