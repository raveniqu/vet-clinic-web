import { useStore } from "@tanstack/react-form";
import { useCallback, useEffect, useRef } from "react";
import { useAppForm } from "#/client/shared/components/app-form";
import { useEncounterSharedOverlayContext } from "../contexts/encounter-shared-overlay.context";
import {
	CANCEL_ENCOUNTER_REASON_PRESETS,
	cancelEncounterFormSchema,
	INITIAL_CANCEL_ENCOUNTER_FORM_VALUES,
} from "../models/encounters-forms.model";
import { useEncounterActions } from "./use-encounters";

export function useCancelEncounterDialog() {
	const { cancelTarget, closeCancelEncounter } =
		useEncounterSharedOverlayContext();
	const { cancelEncounter, isCancellingEncounter } = useEncounterActions();

	const actionRef = useRef({
		cancelTarget,
		cancelEncounter,
		closeCancelEncounter,
	});
	actionRef.current = {
		cancelTarget,
		cancelEncounter,
		closeCancelEncounter,
	};

	const form = useAppForm({
		defaultValues: INITIAL_CANCEL_ENCOUNTER_FORM_VALUES,
		validators: {
			onSubmit: cancelEncounterFormSchema,
		},
		onSubmit: async ({ value }) => {
			const activeTarget = actionRef.current.cancelTarget;
			if (!activeTarget) return;

			await actionRef.current.cancelEncounter({
				encounterId: activeTarget.encounterId,
				cancellationReason: value.cancellationReason.trim(),
			});
			actionRef.current.closeCancelEncounter();
		},
	});

	const open = cancelTarget !== null;

	useEffect(() => {
		if (!open) {
			form.reset(INITIAL_CANCEL_ENCOUNTER_FORM_VALUES);
		}
	}, [form, open]);

	const cancellationReasonValue = useStore(
		form.store,
		(state) => state.values.cancellationReason,
	);

	const applyPresetReason = useCallback(
		(preset: string) => {
			form.setFieldValue("cancellationReason", preset);
		},
		[form],
	);

	const handleOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (isCancellingEncounter && !nextOpen) return;
			if (!nextOpen) {
				closeCancelEncounter();
			}
		},
		[closeCancelEncounter, isCancellingEncounter],
	);

	return {
		open,
		cancelTarget,
		form,
		presets: CANCEL_ENCOUNTER_REASON_PRESETS,
		cancellationReasonValue,
		isPending: isCancellingEncounter,
		onOpenChange: handleOpenChange,
		applyPresetReason,
		closeCancelEncounter,
	};
}
