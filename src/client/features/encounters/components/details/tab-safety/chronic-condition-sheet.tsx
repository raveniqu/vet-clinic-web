import { ChronicConditionSheetShell } from "#/client/features/encounters/components/details/tab-safety/chronic-condition-sheet/chronic-condition-sheet-shell";
import { ChronicConditionFormProvider } from "#/client/features/encounters/contexts/chronic-condition-form.context";

export function ChronicConditionSheet() {
	return (
		<ChronicConditionFormProvider>
			<ChronicConditionSheetShell />
		</ChronicConditionFormProvider>
	);
}
