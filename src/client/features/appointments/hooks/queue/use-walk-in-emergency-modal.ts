import { useCallback, useEffect, useMemo } from "react";
import { useQueueOverlayContext } from "#/client/features/appointments/contexts/queue/queue-overlay.context";
import { useWalkInCaseContext } from "#/client/features/appointments/contexts/queue/walk-in-case.context";
import { mapEmergencyFormToInput } from "#/client/features/appointments/helpers/queue/queue-form-mapper.helper";
import {
	EMERGENCY_SPECIES_OPTIONS,
	INITIAL_WALK_IN_EMERGENCY_VALUES,
	walkInEmergencyFormSchema,
} from "#/client/features/appointments/models/queue/queue-forms.model";
import { useAppForm } from "#/client/shared/components/app-form";
import { useQueueActions, useQueueBoardData } from "./use-queues";

export function useWalkInEmergencyModal() {
	const { closeWalkInSheet, openQueueDetail } = useQueueOverlayContext();
	const { emergencyModalOpen, setEmergencyModalOpen } = useWalkInCaseContext();
	const { vetWorkloads } = useQueueBoardData();
	const { createEmergencyWalkIn, isCreatingEmergencyWalkIn } =
		useQueueActions();

	const form = useAppForm({
		defaultValues: INITIAL_WALK_IN_EMERGENCY_VALUES,
		validators: {
			onSubmit: walkInEmergencyFormSchema,
		},
		onSubmit: async ({ value }) => {
			const result = await createEmergencyWalkIn(
				mapEmergencyFormToInput(value),
			);
			setEmergencyModalOpen(false);
			closeWalkInSheet();
			openQueueDetail(result.queueEntry.queueEntryId);
		},
	});

	useEffect(() => {
		if (!emergencyModalOpen) {
			form.reset(INITIAL_WALK_IN_EMERGENCY_VALUES);
		}
	}, [emergencyModalOpen, form]);

	const vetOptions = useMemo(
		() => [
			{ value: "UNASSIGNED", label: "ยังไม่ระบุหมอ (เร่งด่วนรอรับคิว)" },
			...vetWorkloads.map((vet) => ({
				value: String(vet.employeeId),
				label: `${vet.shortName} · ${vet.workloadSummary}`,
			})),
		],
		[vetWorkloads],
	);

	const handleOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (isCreatingEmergencyWalkIn && !nextOpen) return;
			setEmergencyModalOpen(nextOpen);
		},
		[isCreatingEmergencyWalkIn, setEmergencyModalOpen],
	);

	return {
		open: emergencyModalOpen,
		handleOpenChange,
		closeModal: () => setEmergencyModalOpen(false),
		form,
		isPending: isCreatingEmergencyWalkIn,
		speciesOptions: EMERGENCY_SPECIES_OPTIONS,
		vetOptions,
	};
}
