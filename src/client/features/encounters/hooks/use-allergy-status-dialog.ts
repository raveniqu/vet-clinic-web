import { useStore } from "@tanstack/react-form";
import { useEffect, useState } from "react";
import { useUpdateEncounterPetAllergyStatusMutation } from "#/client/caches/encounters/mutates/update-encounter-pet-allergy-status.mutate";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabSafetyContext } from "#/client/features/encounters/contexts/encounter-tab-safety.context";
import { resolveEncounterSafetyActor } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import type { AllergyStatusDialogFormValues } from "#/client/features/encounters/models/encounters-safety-forms.model";
import { allergyStatusDialogFormSchema } from "#/client/features/encounters/models/encounters-safety-forms.model";
import { useAppForm } from "#/client/shared/components/app-form";

function buildDefaultValues(
	nextStatus: AllergyStatusDialogFormValues["nextStatus"] = "CONFIRMED",
): AllergyStatusDialogFormValues {
	return {
		nextStatus,
		reason: "",
	};
}

export function useAllergyStatusDialog() {
	const { merged, permissions, currentStaff } = useEncounterDetailContext();
	const { capabilities, allergyStatusTarget, closeAllergyStatusDialog } =
		useEncounterTabSafetyContext();
	const mutation = useUpdateEncounterPetAllergyStatusMutation();
	const [submitError, setSubmitError] = useState<string | null>(null);

	const { encounter } = merged.detail;
	const open = allergyStatusTarget !== null;

	const form = useAppForm({
		defaultValues: buildDefaultValues(),
		validators: {
			onSubmit: allergyStatusDialogFormSchema,
		},
		onSubmit: async ({ value }) => {
			if (
				!allergyStatusTarget ||
				!capabilities.canVerifyOrResolveSafetyItem ||
				mutation.isPending
			) {
				return;
			}
			setSubmitError(null);
			const actor = resolveEncounterSafetyActor({
				currentStaff,
				permissions,
				fallbackVetId: encounter.veterinarianId,
			});
			try {
				await mutation.mutateAsync({
					encounterId: encounter.encounterId,
					...actor,
					payload: {
						petId: encounter.petId,
						allergyId: allergyStatusTarget.allergy.allergyId,
						verificationStatus: value.nextStatus,
						refutedOrResolvedReason: value.reason.trim() || null,
					},
				});
				closeAllergyStatusDialog();
			} catch (error) {
				setSubmitError(
					error instanceof Error
						? error.message
						: "ไม่สามารถปรับสถานะประวัติการแพ้ได้ กรุณาลองใหม่อีกครั้ง",
				);
			}
		},
	});

	useEffect(() => {
		if (!allergyStatusTarget) return;
		setSubmitError(null);
		form.reset(buildDefaultValues(allergyStatusTarget.nextStatus));
	}, [allergyStatusTarget, form]);

	const nextStatusValue = useStore(
		form.store,
		(state) => state.values.nextStatus,
	);

	const requiresReason =
		nextStatusValue === "REFUTED" || nextStatusValue === "RESOLVED";

	const handleOpenChange = (nextOpen: boolean) => {
		if (mutation.isPending && !nextOpen) return;
		if (!nextOpen) closeAllergyStatusDialog();
	};

	return {
		open,
		target: allergyStatusTarget,
		form,
		nextStatusValue,
		requiresReason,
		isPending: mutation.isPending,
		submitError,
		clearSubmitError: () => setSubmitError(null),
		onOpenChange: handleOpenChange,
		closeDialog: closeAllergyStatusDialog,
	};
}
