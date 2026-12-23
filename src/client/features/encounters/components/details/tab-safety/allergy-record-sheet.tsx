import { AllergyRecordSheetShell } from "#/client/features/encounters/components/details/tab-safety/allergy-record-sheet/allergy-record-sheet-shell";
import { AllergyRecordFormProvider } from "#/client/features/encounters/contexts/allergy-record-form.context";

export function AllergyRecordSheet() {
	return (
		<AllergyRecordFormProvider>
			<AllergyRecordSheetShell />
		</AllergyRecordFormProvider>
	);
}
