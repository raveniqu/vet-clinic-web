import { MedicalAlertSheetShell } from "#/client/features/encounters/components/details/tab-safety/medical-alert-sheet/medical-alert-sheet-shell";
import { MedicalAlertFormProvider } from "#/client/features/encounters/contexts/medical-alert-form.context";

export function MedicalAlertSheet() {
	return (
		<MedicalAlertFormProvider>
			<MedicalAlertSheetShell />
		</MedicalAlertFormProvider>
	);
}
