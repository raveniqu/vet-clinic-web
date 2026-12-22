import { useAppForm } from "#/client/shared/components/app-form";
import { useEncounterDetailContext } from "../contexts/encounter-detail.context";
import { useEncounterDetailOverlayContext } from "../contexts/encounter-detail-overlay.context";
import { adaptivePivotFormSchema } from "../models/encounters-forms.model";
import {
	ENCOUNTER_TYPE_LABEL_MAP,
	ENCOUNTER_TYPE_ORDER,
} from "../models/encounters-table.model";

export function useAdaptivePivotTypeDialog() {
	const { merged, pivotType, isPivotingType } = useEncounterDetailContext();
	const { adaptivePivotOpen, setAdaptivePivotOpen } =
		useEncounterDetailOverlayContext();
	const { encounter } = merged.detail;

	const form = useAppForm({
		defaultValues: {
			encounterType: encounter.encounterType,
		},
		validators: {
			onSubmit: adaptivePivotFormSchema,
		},
		onSubmit: async ({ value }) => {
			if (isPivotingType) return;
			await pivotType({
				encounterId: encounter.encounterId,
				encounterType: value.encounterType,
			});
			setAdaptivePivotOpen(false);
		},
	});

	const handleOpenChange = (open: boolean) => {
		if (!open && isPivotingType) return;
		if (open) {
			form.reset({
				encounterType: encounter.encounterType,
			});
		}
		setAdaptivePivotOpen(open);
	};

	const typeOptions = ENCOUNTER_TYPE_ORDER.map((type) => ({
		value: type,
		label: ENCOUNTER_TYPE_LABEL_MAP[type],
	}));

	return {
		open: adaptivePivotOpen,
		onOpenChange: handleOpenChange,
		encounter,
		form,
		typeOptions,
		isPending: isPivotingType,
	};
}
