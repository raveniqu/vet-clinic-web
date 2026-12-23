import { EncounterTabMedicationsProvider } from "#/client/features/encounters/contexts/encounter-tab-medications.context";
import { CancelPrescriptionDialog } from "./cancel-prescription-dialog";
import { ClinicServiceChargeSheet } from "./clinic-service-charge-sheet";
import { EncounterInClinicCareCard } from "./encounter-in-clinic-care-card";
import { EncounterMedicationsStatusBanner } from "./encounter-medications-status-banner";
import { EncounterMedicationsSummaryStrip } from "./encounter-medications-summary-strip";
import { EncounterPrescriptionsCard } from "./encounter-prescriptions-card";
import { InClinicMedicationSheet } from "./in-clinic-medication-sheet";
import { PrescriptionOrderSheet } from "./prescription-order-sheet";
import { RemoveInClinicChargeDialog } from "./remove-in-clinic-charge-dialog";

export function EncounterTabMedications() {
	return (
		<EncounterTabMedicationsProvider>
			<div className="flex flex-col gap-6">
				<EncounterMedicationsStatusBanner />
				<EncounterMedicationsSummaryStrip />
				<EncounterInClinicCareCard />
				<EncounterPrescriptionsCard />
			</div>

			<ClinicServiceChargeSheet />
			<InClinicMedicationSheet />
			<PrescriptionOrderSheet />
			<CancelPrescriptionDialog />
			<RemoveInClinicChargeDialog />
		</EncounterTabMedicationsProvider>
	);
}
