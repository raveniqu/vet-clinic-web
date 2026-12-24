import { MedicalDocumentSheetShell } from "#/client/features/encounters/components/details/tab-documents/medical-document-sheet/medical-document-sheet-shell";
import { MedicalDocumentFormProvider } from "#/client/features/encounters/contexts/medical-document-form.context";

export function MedicalDocumentSheet() {
	return (
		<MedicalDocumentFormProvider>
			<MedicalDocumentSheetShell />
		</MedicalDocumentFormProvider>
	);
}
