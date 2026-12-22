import { EncounterTabSafetyProvider } from "#/client/features/encounters/contexts/encounter-tab-safety.context";
import { AdverseReactionDialog } from "./adverse-reaction-dialog";
import { AllergyRecordSheet } from "./allergy-record-sheet";
import { AllergyStatusDialog } from "./allergy-status-dialog";
import { ChronicConditionSheet } from "./chronic-condition-sheet";
import { ConditionStatusDialog } from "./condition-status-dialog";
import { DeactivateMedicalAlertDialog } from "./deactivate-medical-alert-dialog";
import { EncounterAllergiesCard } from "./encounter-allergies-card";
import { EncounterChronicConditionsCard } from "./encounter-chronic-conditions-card";
import { EncounterMedicalAlertsCard } from "./encounter-medical-alerts-card";
import { EncounterSafetyIntakeCard } from "./encounter-safety-intake-card";
import { EncounterSafetyReadOnlyBanner } from "./encounter-safety-read-only-banner";
import { EncounterVaccineCategoryBar } from "./encounter-vaccine-category-bar";
import { EncounterVaccineHistoryCard } from "./encounter-vaccine-history-card";
import { EncounterVaccinePlansCard } from "./encounter-vaccine-plans-card";
import { MedicalAlertSheet } from "./medical-alert-sheet";
import { SkipVaccinePlanDialog } from "./skip-vaccine-plan-dialog";
import { VaccinationPlanSheet } from "./vaccination-plan-sheet";
import { VaccinationRecordSheet } from "./vaccination-record-sheet";

export function EncounterTabSafetyVaccines() {
	return (
		<EncounterTabSafetyProvider>
			<div className="flex flex-col gap-6 md:gap-8">
				<EncounterSafetyReadOnlyBanner />

				<section
					aria-label="ความปลอดภัยและการคัดกรองแรกรับ"
					className="flex flex-col gap-6"
				>
					<EncounterMedicalAlertsCard />
					<EncounterSafetyIntakeCard />
					<div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">
						<EncounterAllergiesCard />
						<EncounterChronicConditionsCard />
					</div>
				</section>

				<section
					aria-label="สมุดวัคซีนและแผนการป้องกันโรค"
					className="flex flex-col gap-6"
				>
					<EncounterVaccineCategoryBar />
					<EncounterVaccinePlansCard />
					<EncounterVaccineHistoryCard />
				</section>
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
