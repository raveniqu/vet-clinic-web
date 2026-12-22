import { EncounterTabSafetyProvider } from "#/client/features/encounters/contexts/encounter-tab-safety.context";
import { AdverseReactionDialog } from "./adverse-reaction-dialog";
import { AllergyRecordSheet } from "./allergy-record-sheet";
import { AllergyStatusDialog } from "./allergy-status-dialog";
import { ChronicConditionSheet } from "./chronic-condition-sheet";
import { ConditionStatusDialog } from "./condition-status-dialog";
import { DeactivateMedicalAlertDialog } from "./deactivate-medical-alert-dialog";
import { EncounterSafetyReadOnlyBanner } from "./encounter-safety-read-only-banner";
import { EncounterSafetySectionSwitcher } from "./encounter-safety-section-switcher";
import { MedicalAlertSheet } from "./medical-alert-sheet";
import { SkipVaccinePlanDialog } from "./skip-vaccine-plan-dialog";
import { VaccinationPlanSheet } from "./vaccination-plan-sheet";
import { VaccinationRecordSheet } from "./vaccination-record-sheet";

export function EncounterTabSafetyVaccines() {
	return (
		<EncounterTabSafetyProvider>
			<div className="flex flex-col gap-4">
				<EncounterSafetyReadOnlyBanner />
				<EncounterSafetySectionSwitcher />
			</div>

			<AllergyRecordSheet />
			<ChronicConditionSheet />
			<MedicalAlertSheet />
			<VaccinationPlanSheet />
			<VaccinationRecordSheet />

			<AllergyStatusDialog />
			<ConditionStatusDialog />
			<DeactivateMedicalAlertDialog />
			<SkipVaccinePlanDialog />
			<AdverseReactionDialog />
		</EncounterTabSafetyProvider>
	);
}
