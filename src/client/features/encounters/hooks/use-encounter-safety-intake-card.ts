import { useCallback, useState } from "react";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabSafetyContext } from "#/client/features/encounters/contexts/encounter-tab-safety.context";

export function useEncounterSafetyIntakeCard() {
	const {
		merged,
		permissions,
		currentStaff,
		confirmSafety,
		isConfirmingSafety,
	} = useEncounterDetailContext();
	const {
		capabilities,
		activeAllergies,
		activeConditions,
		openAllergySheet,
		openConditionSheet,
	} = useEncounterTabSafetyContext();

	const [pendingClearMode, setPendingClearMode] = useState<
		"ALLERGY" | "CONDITION" | "BOTH" | null
	>(null);

	const { detail } = merged;
	const { encounter } = detail;

	const hasInitialAllergyText = Boolean(detail.initialAllergyHistory?.trim());
	const hasInitialConditionText = Boolean(detail.initialMedicalHistory?.trim());
	const needsIntakeAttention =
		encounter.allergyAssessmentStatus === "UNASSESSED" ||
		encounter.conditionAssessmentStatus === "UNASSESSED";

	const [showInitialNotesWhenDone, setShowInitialNotesWhenDone] =
		useState(false);

	const canConfirmNoKnownAllergies =
		capabilities.canConfirmSafetyClear &&
		encounter.allergyAssessmentStatus === "UNASSESSED" &&
		activeAllergies.length === 0;

	const canConfirmNoKnownConditions =
		capabilities.canConfirmSafetyClear &&
		encounter.conditionAssessmentStatus === "UNASSESSED" &&
		activeConditions.length === 0;

	const promoteInitialAllergy = useCallback(() => {
		const rawText = detail.initialAllergyHistory?.trim();
		if (!rawText) return;
		openAllergySheet({
			allergenName: rawText.length <= 60 ? rawText : "",
			reactionDescription: rawText,
		});
	}, [detail.initialAllergyHistory, openAllergySheet]);

	const promoteInitialCondition = useCallback(() => {
		const rawText = detail.initialMedicalHistory?.trim();
		if (!rawText) return;
		openConditionSheet({
			conditionName: rawText.length <= 60 ? rawText : "",
			managementNotes: rawText,
		});
	}, [detail.initialMedicalHistory, openConditionSheet]);

	const handleConfirmClear = useCallback(
		async (mode: "ALLERGY" | "CONDITION" | "BOTH") => {
			if (!capabilities.canConfirmSafetyClear || isConfirmingSafety) return;
			const confirmNoKnownAllergies =
				(mode === "ALLERGY" || mode === "BOTH") && canConfirmNoKnownAllergies;
			const confirmNoKnownConditions =
				(mode === "CONDITION" || mode === "BOTH") &&
				canConfirmNoKnownConditions;
			if (!confirmNoKnownAllergies && !confirmNoKnownConditions) return;

			setPendingClearMode(mode);
			try {
				await confirmSafety({
					encounterId: encounter.encounterId,
					confirmNoKnownAllergies,
					confirmNoKnownConditions,
					reviewedByStaffId: currentStaff?.staffId ?? encounter.veterinarianId,
				});
			} finally {
				setPendingClearMode(null);
			}
		},
		[
			canConfirmNoKnownAllergies,
			canConfirmNoKnownConditions,
			capabilities.canConfirmSafetyClear,
			confirmSafety,
			currentStaff?.staffId,
			encounter.encounterId,
			encounter.veterinarianId,
			isConfirmingSafety,
		],
	);

	return {
		needsIntakeAttention,
		showInitialNotesWhenDone,
		setShowInitialNotesWhenDone,
		allergyAssessmentStatus: encounter.allergyAssessmentStatus,
		conditionAssessmentStatus: encounter.conditionAssessmentStatus,
		initialAllergyHistory: detail.initialAllergyHistory,
		initialMedicalHistory: detail.initialMedicalHistory,
		hasInitialAllergyText,
		hasInitialConditionText,
		safetyReviewedAt: detail.safetyReviewedAt,
		safetyReviewedByName: detail.safetyReviewedByName,
		canAddSafetyItem: capabilities.canAddSafetyItem,
		canConfirmSafetyClear: capabilities.canConfirmSafetyClear,
		canConfirmNoKnownAllergies,
		canConfirmNoKnownConditions,
		showVetAssistantNotice:
			!permissions.canConfirmSafety &&
			permissions.canWriteSafetySuspectedItems &&
			!capabilities.isStandardWriteLocked,
		isConfirmingSafety,
		pendingClearMode,
		promoteInitialAllergy,
		promoteInitialCondition,
		handleConfirmClear,
	};
}
