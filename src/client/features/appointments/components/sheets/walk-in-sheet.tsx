import { WalkInStandardModalsProvider } from "#/client/features/appointments/contexts/walk-in-standard-modals.context";
import { WalkInSheetShell } from "./walk-in-sheet-shell";

export function WalkInSheet() {
	return (
		<WalkInStandardModalsProvider>
			<WalkInSheetShell />
		</WalkInStandardModalsProvider>
	);
}
