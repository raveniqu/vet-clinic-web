import { useStore } from "@tanstack/react-form";
import { useCallback, useEffect, useMemo } from "react";
import { useQueueOverlayContext } from "#/client/features/appointments/contexts/queue/queue-overlay.context";
import { useWalkInCaseContext } from "#/client/features/appointments/contexts/queue/walk-in-case.context";
import { mapWalkInFormToInput } from "#/client/features/appointments/helpers/queue/queue-form-mapper.helper";
import {
	computeEstimatedQueuePosition,
	getPriorityImpactDescription,
} from "#/client/features/appointments/helpers/queue/queue-status.helper";
import {
	INITIAL_WALK_IN_INTAKE_VALUES,
	VISIT_REASON_PRESETS,
	walkInIntakeFormSchema,
} from "#/client/features/appointments/models/queue/queue-forms.model";
import { useAppForm } from "#/client/shared/components/app-form";
import type { QueuePriorityLevelDto } from "#/shared/schemas/queues/queue-enums.schema";
import { useQueueActions, useQueueBoardData } from "./use-queues";

export const WALK_IN_INTAKE_FORM_ID = "walk-in-intake-form";

export function useWalkInIntakeForm() {
	const { walkInSheetOpen, closeWalkInSheet, openQueueDetail } =
		useQueueOverlayContext();
	const { selectedPet, lockReason } = useWalkInCaseContext();
	const { queueEntries, vetWorkloads } = useQueueBoardData();
	const { createWalkInQueue, isCreatingWalkIn } = useQueueActions();

	const soleVetOptionValue =
		vetWorkloads.length === 1 && vetWorkloads[0]
			? String(vetWorkloads[0].employeeId)
			: null;

	const form = useAppForm({
		defaultValues: {
			...INITIAL_WALK_IN_INTAKE_VALUES,
			veterinarianId:
				soleVetOptionValue ?? INITIAL_WALK_IN_INTAKE_VALUES.veterinarianId,
		},
		validators: {
			onSubmit: walkInIntakeFormSchema,
		},
		onSubmit: async ({ value }) => {
			if (!selectedPet || lockReason !== null) return;
			const input = mapWalkInFormToInput(selectedPet, value);
			const result = await createWalkInQueue(input);
			closeWalkInSheet();
			openQueueDetail(result.queueEntry.queueEntryId);
		},
	});

	useEffect(() => {
		if (!walkInSheetOpen) {
			form.reset({
				...INITIAL_WALK_IN_INTAKE_VALUES,
				veterinarianId:
					soleVetOptionValue ?? INITIAL_WALK_IN_INTAKE_VALUES.veterinarianId,
			});
			return;
		}
		if (
			soleVetOptionValue !== null &&
			form.getFieldValue("veterinarianId") === "UNASSIGNED" &&
			!form.getFieldMeta("veterinarianId")?.isDirty
		) {
			form.setFieldValue("veterinarianId", soleVetOptionValue);
		}
	}, [form, soleVetOptionValue, walkInSheetOpen]);

	const selectedPriority = useStore(
		form.store,
		(state) => state.values.priorityLevel,
	);

	const positionEstimate = useMemo(
		() => computeEstimatedQueuePosition(queueEntries, selectedPriority),
		[queueEntries, selectedPriority],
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

	const applyVisitReasonPreset = useCallback(
		(preset: string) => {
			form.setFieldValue("visitReason", preset);
		},
		[form],
	);

	const handlePriorityChange = useCallback(
		(nextPriority: QueuePriorityLevelDto) => {
			form.setFieldValue("priorityLevel", nextPriority);
		},
		[form],
	);

	return {
		formId: WALK_IN_INTAKE_FORM_ID,
		form,
		isDisabled: lockReason !== null || isCreatingWalkIn,
		selectedPriority,
		priorityImpactText,
		positionEstimate,
		vetOptions,
		visitReasonPresets: VISIT_REASON_PRESETS,
		applyVisitReasonPreset,
		handlePriorityChange,
	};
}
