import { VaccinationRecordSheetShell } from "#/client/features/encounters/components/details/tab-safety/vaccination-record-sheet/vaccination-record-sheet-shell";
import { VaccinationRecordFormProvider } from "#/client/features/encounters/contexts/vaccination-record-form.context";

export function VaccinationRecordSheet() {
	return (
		<VaccinationRecordFormProvider>
			<VaccinationRecordSheetShell />
		</VaccinationRecordFormProvider>
	);
}
