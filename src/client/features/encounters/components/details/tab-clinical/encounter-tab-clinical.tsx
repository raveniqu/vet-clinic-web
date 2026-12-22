import { EncounterClinicalNoteCard } from "./encounter-clinical-note-card";
import { EncounterDiagnosesCard } from "./encounter-diagnoses-card";
import { EncounterInitialHistoryCard } from "./encounter-initial-history-card";
import { EncounterOrdersSummaryCard } from "./encounter-orders-summary-card";
import { EncounterVitalSignsCard } from "./encounter-vital-signs-card";
import { EncounterWeightCard } from "./encounter-weight-card";
import { RecordVitalSignSheet } from "./record-vital-sign-sheet";

export function EncounterTabClinical() {
	return (
		<>
			<div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
				<div className="flex flex-col gap-4 lg:col-span-5">
					<EncounterWeightCard />
					<EncounterVitalSignsCard />
					<EncounterOrdersSummaryCard />
				</div>

				<div className="flex flex-col gap-4 lg:col-span-7">
					<EncounterInitialHistoryCard />
					<EncounterClinicalNoteCard />
					<EncounterDiagnosesCard />
				</div>
			</div>

			<RecordVitalSignSheet />
		</>
	);
}
