import { useStore } from "@tanstack/react-form";
import { useCallback, useEffect, useMemo } from "react";
import { useAppointmentOverlayContext } from "#/client/features/appointments/contexts/appointment/appointment-overlay.context";
import { useWalkInCaseContext } from "#/client/features/appointments/contexts/appointment/walk-in-case.context";
import {
	getPriorityImpactDescription,
	mapWalkInFormToInput,
} from "#/client/features/appointments/helpers/appointment/appointment-walk-in-mapper.helper";
import {
	INITIAL_WALK_IN_INTAKE_VALUES,
	VISIT_REASON_PRESETS,
	walkInIntakeFormSchema,
} from "#/client/features/appointments/models/appointment/appointment-walk-in-form.model";
import { useAppForm } from "#/client/shared/components/app-form";
import { useAppointmentActions } from "./use-appointments";

export const WALK_IN_INTAKE_FORM_ID = "appointment-walk-in-intake-form";

export function useWalkInIntakeForm() {
	const { walkInSheetOpen, closeWalkInSheet, openAppointmentDetail } =
		useAppointmentOverlayContext();
	const { selectedPet, lockReason } = useWalkInCaseContext();
	const { createWalkInAppointment, isCreatingWalkIn } = useAppointmentActions();

	const form = useAppForm({
		defaultValues: INITIAL_WALK_IN_INTAKE_VALUES,
		validators: {
			onSubmit: walkInIntakeFormSchema,
		},
		onSubmit: async ({ value }) => {
			if (!selectedPet || lockReason !== null) return;
			const input = mapWalkInFormToInput(selectedPet, value);
			const result = await createWalkInAppointment(input);
			closeWalkInSheet();
			openAppointmentDetail(result.appointment.appointmentId);
		},
	});

	useEffect(() => {
		if (!walkInSheetOpen) {
			form.reset(INITIAL_WALK_IN_INTAKE_VALUES);
		}
	}, [form, walkInSheetOpen]);

	const selectedPriority = useStore(
		form.store,
		(state) => state.values.priorityLevel,
	);

	const priorityImpactText = useMemo(
		() => getPriorityImpactDescription(selectedPriority),
		[selectedPriority],
	);

	const applyVisitReasonPreset = useCallback(
		(preset: string) => {
			form.setFieldValue("visitReason", preset);
		},
		[form],
	);

	return {
		formId: WALK_IN_INTAKE_FORM_ID,
		form,
		isDisabled: lockReason !== null || isCreatingWalkIn,
		selectedPriority,
		priorityImpactText,
		visitReasonPresets: VISIT_REASON_PRESETS,
		applyVisitReasonPreset,
	};
}
