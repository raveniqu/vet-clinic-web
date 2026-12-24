import { ClinicalAmendmentSheetShell } from "#/client/features/encounters/components/details/tab-documents/clinical-amendment-sheet/clinical-amendment-sheet-shell";
import { ClinicalAmendmentFormProvider } from "#/client/features/encounters/contexts/clinical-amendment-form.context";

export function ClinicalAmendmentSheet() {
	return (
		<ClinicalAmendmentFormProvider>
			<ClinicalAmendmentSheetShell />
		</ClinicalAmendmentFormProvider>
	);
}
