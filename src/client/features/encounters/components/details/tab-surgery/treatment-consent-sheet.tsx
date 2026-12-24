import { TreatmentConsentSheetShell } from "#/client/features/encounters/components/details/tab-surgery/treatment-consent-sheet/treatment-consent-sheet-shell";
import { TreatmentConsentFormProvider } from "#/client/features/encounters/contexts/treatment-consent-form.context";

export function TreatmentConsentSheet() {
	return (
		<TreatmentConsentFormProvider>
			<TreatmentConsentSheetShell />
		</TreatmentConsentFormProvider>
	);
}
