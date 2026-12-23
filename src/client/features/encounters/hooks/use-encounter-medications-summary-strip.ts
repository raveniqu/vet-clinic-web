import { useEncounterTabMedicationsContext } from "#/client/features/encounters/contexts/encounter-tab-medications.context";
import { formatEstimatedSubtotalBaht } from "#/client/features/encounters/helpers/encounter-tab-medications.helper";

export function useEncounterMedicationsSummaryStrip() {
	const { summaryMetrics } = useEncounterTabMedicationsContext();

	return {
		serviceCount: summaryMetrics.serviceCount,
		inClinicMedicationCount: summaryMetrics.inClinicMedicationCount,
		serviceAndInClinicCount: summaryMetrics.serviceAndInClinicCount,
		totalPrescriptionCount: summaryMetrics.totalPrescriptionCount,
		pendingPrescriptionCount: summaryMetrics.pendingPrescriptionCount,
		estimatedSubtotalLabel: formatEstimatedSubtotalBaht(
			summaryMetrics.estimatedRoomBillableTotal,
		),
	};
}
