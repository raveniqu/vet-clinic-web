import { FollowUpSheetShell } from "#/client/features/encounters/components/details/tab-documents/follow-up-sheet/follow-up-sheet-shell";
import { FollowUpFormProvider } from "#/client/features/encounters/contexts/follow-up-form.context";

export function FollowUpSheet() {
	return (
		<FollowUpFormProvider>
			<FollowUpSheetShell />
		</FollowUpFormProvider>
	);
}
