import { RecordVitalSignSheetShell } from "#/client/features/encounters/components/details/tab-clinical/record-vital-sign-sheet/record-vital-sign-sheet-shell";
import { RecordVitalSignFormProvider } from "#/client/features/encounters/contexts/record-vital-sign-form.context";

export function RecordVitalSignSheet() {
	return (
		<RecordVitalSignFormProvider>
			<RecordVitalSignSheetShell />
		</RecordVitalSignFormProvider>
	);
}
