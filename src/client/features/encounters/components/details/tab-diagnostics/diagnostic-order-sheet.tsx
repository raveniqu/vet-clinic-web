import { DiagnosticOrderSheetShell } from "#/client/features/encounters/components/details/tab-diagnostics/diagnostic-order-sheet/diagnostic-order-sheet-shell";
import { DiagnosticOrderFormProvider } from "#/client/features/encounters/contexts/diagnostic-order-form.context";

export function DiagnosticOrderSheet() {
	return (
		<DiagnosticOrderFormProvider>
			<DiagnosticOrderSheetShell />
		</DiagnosticOrderFormProvider>
	);
}
