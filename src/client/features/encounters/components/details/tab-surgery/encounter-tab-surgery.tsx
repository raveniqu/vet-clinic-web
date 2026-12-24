import { AnesthesiaLogSheet } from "#/client/features/encounters/components/details/tab-surgery/anesthesia-log-sheet";
import { ConsentEvidencePreviewDialog } from "#/client/features/encounters/components/details/tab-surgery/consent-evidence-preview-dialog";
import { CostEstimateSheet } from "#/client/features/encounters/components/details/tab-surgery/cost-estimate-sheet";
import { EncounterEstimateConsentSection } from "#/client/features/encounters/components/details/tab-surgery/encounter-estimate-consent-section";
import { EncounterSurgeryRecordsSection } from "#/client/features/encounters/components/details/tab-surgery/encounter-surgery-records-section";
import { EncounterSurgeryStatusBanner } from "#/client/features/encounters/components/details/tab-surgery/encounter-surgery-status-banner";
import { EncounterSurgerySummaryStrip } from "#/client/features/encounters/components/details/tab-surgery/encounter-surgery-summary-strip";
import { SurgeryCancelDialog } from "#/client/features/encounters/components/details/tab-surgery/surgery-cancel-dialog";
import { SurgeryDischargeDialog } from "#/client/features/encounters/components/details/tab-surgery/surgery-discharge-dialog";
import { SurgeryRecordSheet } from "#/client/features/encounters/components/details/tab-surgery/surgery-record-sheet";
import { SurgeryReferralDialog } from "#/client/features/encounters/components/details/tab-surgery/surgery-referral-dialog";
import { TreatmentConsentSheet } from "#/client/features/encounters/components/details/tab-surgery/treatment-consent-sheet";
import { EncounterTabSurgeryProvider } from "#/client/features/encounters/contexts/encounter-tab-surgery.context";

export function EncounterTabSurgery() {
	return (
		<EncounterTabSurgeryProvider>
			<div className="flex flex-col gap-4">
				<EncounterSurgeryStatusBanner />
				<EncounterSurgerySummaryStrip />
				<EncounterEstimateConsentSection />
				<EncounterSurgeryRecordsSection />
			</div>

			<CostEstimateSheet />
			<TreatmentConsentSheet />
			<ConsentEvidencePreviewDialog />
			<SurgeryRecordSheet />
			<AnesthesiaLogSheet />
			<SurgeryDischargeDialog />
			<SurgeryReferralDialog />
			<SurgeryCancelDialog />
		</EncounterTabSurgeryProvider>
	);
}
