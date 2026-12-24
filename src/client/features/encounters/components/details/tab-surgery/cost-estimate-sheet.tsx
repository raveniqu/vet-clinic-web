import { CostEstimateSheetShell } from "#/client/features/encounters/components/details/tab-surgery/cost-estimate-sheet/cost-estimate-sheet-shell";
import { CostEstimateFormProvider } from "#/client/features/encounters/contexts/cost-estimate-form.context";

export function CostEstimateSheet() {
	return (
		<CostEstimateFormProvider>
			<CostEstimateSheetShell />
		</CostEstimateFormProvider>
	);
}
