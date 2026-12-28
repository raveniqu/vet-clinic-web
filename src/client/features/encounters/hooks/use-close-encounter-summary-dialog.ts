import { useNavigate } from "@tanstack/react-router";
import { useRef } from "react";
import { useAppForm } from "#/client/shared/components/app-form";
import { buildEncounterCloseReadinessView } from "#/client/shared/helpers/encounter-close-readiness.helper";
import { useEncounterDetailContext } from "../contexts/encounter-detail.context";
import { useEncounterDetailOverlayContext } from "../contexts/encounter-detail-overlay.context";
import {
	closeEncounterFormSchema,
	INITIAL_CLOSE_ENCOUNTER_FORM_VALUES,
} from "../models/encounters-forms.model";

export function useCloseEncounterSummaryDialog() {
	const navigate = useNavigate();
	const { merged, closeEncounter, isClosingEncounter } =
		useEncounterDetailContext();
	const { closeSummaryOpen, setCloseSummaryOpen } =
		useEncounterDetailOverlayContext();

	const { encounter, closeReadiness, dischargeInstructions } = merged.detail;
	const redirectToPosRef = useRef(false);

	const form = useAppForm({
		defaultValues: {
			dischargeInstructions:
				dischargeInstructions ??
				INITIAL_CLOSE_ENCOUNTER_FORM_VALUES.dischargeInstructions,
		},
		validators: {
			onSubmit: closeEncounterFormSchema,
		},
		onSubmit: async ({ value }) => {
			if (isClosingEncounter) return;
			const shouldGoPos = redirectToPosRef.current;
			await closeEncounter({
				encounterId: encounter.encounterId,
				dischargeInstructions: value.dischargeInstructions.trim() || null,
				redirectToPos: shouldGoPos,
			});
			setCloseSummaryOpen(false);
			if (shouldGoPos) {
				void navigate({ to: "/pos" });
			}
		},
	});

	const handleOpenChange = (open: boolean) => {
		if (!open && isClosingEncounter) return;
		if (open) {
			redirectToPosRef.current = false;
			form.reset({
				dischargeInstructions: dischargeInstructions ?? "",
			});
		}
		setCloseSummaryOpen(open);
	};

	const submitCloseOnly = () => {
		redirectToPosRef.current = false;
		void form.handleSubmit();
	};

	const submitCloseAndGoPos = () => {
		redirectToPosRef.current = true;
		void form.handleSubmit();
	};

	const {
		checklistItems,
		pendingInHouseLabWarning,
		pendingOutsourcedLabNotice,
		activeSurgeryBlockerWarning,
	} = buildEncounterCloseReadinessView(closeReadiness);

	return {
		open: closeSummaryOpen,
		onOpenChange: handleOpenChange,
		encounter,
		form,
		checklistItems,
		pendingInHouseLabWarning,
		pendingOutsourcedLabNotice,
		activeSurgeryBlockerWarning,
		isPending: isClosingEncounter,
		submitCloseOnly,
		submitCloseAndGoPos,
	};
}
