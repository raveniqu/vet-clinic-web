import { AnesthesiaLogSheetShell } from "#/client/features/encounters/components/details/tab-surgery/anesthesia-log-sheet/anesthesia-log-sheet-shell";
import { AnesthesiaLogFormProvider } from "#/client/features/encounters/contexts/anesthesia-log-form.context";

export function AnesthesiaLogSheet() {
	return (
		<AnesthesiaLogFormProvider>
			<AnesthesiaLogSheetShell />
		</AnesthesiaLogFormProvider>
	);
}
