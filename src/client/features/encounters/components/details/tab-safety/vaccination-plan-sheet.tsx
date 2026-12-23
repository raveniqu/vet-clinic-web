import { VaccinationPlanSheetShell } from "#/client/features/encounters/components/details/tab-safety/vaccination-plan-sheet/vaccination-plan-sheet-shell";
import { VaccinationPlanFormProvider } from "#/client/features/encounters/contexts/vaccination-plan-form.context";

export function VaccinationPlanSheet() {
	return (
		<VaccinationPlanFormProvider>
			<VaccinationPlanSheetShell />
		</VaccinationPlanFormProvider>
	);
}
