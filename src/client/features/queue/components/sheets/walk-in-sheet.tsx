import { WalkInStandardModalsProvider } from "#/client/features/queue/contexts/walk-in-standard-modals.context";
import { WalkInSheetShell } from "./walk-in-sheet-shell";

export function WalkInSheet() {
	return (
		<WalkInStandardModalsProvider>
			<WalkInSheetShell />
		</WalkInStandardModalsProvider>
	);
}
