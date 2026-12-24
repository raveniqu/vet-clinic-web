import { DiagnosticResultSheetShell } from "#/client/features/encounters/components/details/tab-diagnostics/diagnostic-result-sheet/diagnostic-result-sheet-shell";
import { DiagnosticResultFormProvider } from "#/client/features/encounters/contexts/diagnostic-result-form.context";

export function DiagnosticResultSheet() {
	return (
		<DiagnosticResultFormProvider>
			<DiagnosticResultSheetShell />
		</DiagnosticResultFormProvider>
	);
}
