import { ClipboardPlus } from "lucide-react";
import {
	AppSheetContent,
	AppSheetTrigger,
} from "#/client/shared/components/app-sheet";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";

export function NewQueueSheet() {
	return (
		<Sheet>
			<AppSheetTrigger
				render={<Button variant="default" className="min-w-38" />}
			>
				<ClipboardPlus />
				<span>เปิดเคสใหม่</span>
			</AppSheetTrigger>
			<AppSheetContent></AppSheetContent>
		</Sheet>
	);
}
