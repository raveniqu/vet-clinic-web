import { SurgeryRecordSheetShell } from "#/client/features/encounters/components/details/tab-surgery/surgery-record-sheet/surgery-record-sheet-shell";
import { SurgeryRecordFormProvider } from "#/client/features/encounters/contexts/surgery-record-form.context";

export function SurgeryRecordSheet() {
	return (
		<SurgeryRecordFormProvider>
			<SurgeryRecordSheetShell />
		</SurgeryRecordFormProvider>
	);
}
