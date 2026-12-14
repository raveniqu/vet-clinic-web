import { useDashboardSearchDialog } from "#/client/features/appointments/hooks/use-dashboard-search-dialog";

import {
	Dialog,
	DialogContent,
} from "#/client/shared/shadcn/components/ui/dialog";

import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import { DashboardSearchDialogBody } from "./dashboard-search-dialog-body";
import { DashboardSearchDialogFooter } from "./dashboard-search-dialog-footer";
import { DashboardSearchDialogHeader } from "./dashboard-search-dialog-header";

export function DashboardSearchDialog() {
	const { isOpen, handleOpenChange } = useDashboardSearchDialog();

	return (
		<Dialog open={isOpen} onOpenChange={handleOpenChange}>
			<DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-xl">
				<DashboardSearchDialogHeader />
				<Separator />
				<DashboardSearchDialogBody />
				<Separator />
				<DashboardSearchDialogFooter />
			</DialogContent>
		</Dialog>
	);
}
