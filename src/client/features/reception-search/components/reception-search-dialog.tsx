import { useReceptionSearchDialog } from "#/client/features/reception-search/hooks/use-reception-search-dialog";
import {
	Dialog,
	DialogContent,
} from "#/client/shared/shadcn/components/ui/dialog";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import { ReceptionSearchDialogBody } from "./reception-search-dialog-body";
import { ReceptionSearchDialogFooter } from "./reception-search-dialog-footer";
import { ReceptionSearchDialogHeader } from "./reception-search-dialog-header";

export function ReceptionSearchDialog() {
	const { isOpen, handleOpenChange } = useReceptionSearchDialog();

	return (
		<Dialog open={isOpen} onOpenChange={handleOpenChange}>
			<DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-xl">
				<ReceptionSearchDialogHeader />
				<Separator />
				<ReceptionSearchDialogBody />
				<Separator />
				<ReceptionSearchDialogFooter />
			</DialogContent>
		</Dialog>
	);
}
