import { UserPlus } from "lucide-react";
import { useWalkInSheet } from "#/client/features/queue/hooks/use-walk-in-sheet";
import { useWalkInSheetVisibility } from "#/client/features/queue/hooks/use-walk-in-standard-bridge";
import { AppConfirmDialog } from "#/client/shared/components/app-confirm-dialog";
import { AppSheetContent } from "#/client/shared/components/app-sheet";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import {
	Sheet,
	SheetDescription,
	SheetHeader,
	SheetTitle,
} from "#/client/shared/shadcn/components/ui/sheet";
import { WalkInClientModal } from "./walk-in-client-modal";
import { WalkInFooter } from "./walk-in-footer";
import { WalkInIntakeSection } from "./walk-in-intake-section";
import { WalkInPetSection } from "./walk-in-pet-section";
import { WalkInStandardClientModals } from "./walk-in-standard-client-modals";

export function WalkInSheetShell() {
	const {
		isOpen,
		handleOpenChange,
		isDiscardDialogOpen,
		discardDialogMeta,
		handleDiscardDialogOpenChange,
		confirmDiscardChanges,
	} = useWalkInSheet();
	const { isOverlayBlockingSheet } = useWalkInSheetVisibility();

	return (
		<>
			<Sheet
				open={isOpen && !isOverlayBlockingSheet}
				onOpenChange={handleOpenChange}
			>
				<AppSheetContent className="flex h-full w-full! flex-col gap-0 p-0">
					<SheetHeader className="gap-2 px-4 pt-6 pr-12 pb-4 text-left sm:px-6 sm:pr-16">
						<SheetTitle className="flex items-center gap-2 text-base sm:text-lg">
							<UserPlus className="size-5 text-primary" aria-hidden="true" />
							<span>รับคิว Walk-in</span>
						</SheetTitle>
						<SheetDescription className="text-sm leading-relaxed">
							เลือกสัตว์เลี้ยงและระบุอาการเบื้องต้น เพื่อออกบัตรคิวประจำวัน (ไม่ต้องวัด Vitals
							ในขั้นตอนนี้)
						</SheetDescription>
					</SheetHeader>

					<Separator />

					<div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 py-4 sm:px-6">
						<WalkInPetSection />
						<WalkInIntakeSection />
					</div>

					<Separator />
					<WalkInFooter />
				</AppSheetContent>
			</Sheet>

			<WalkInStandardClientModals />
			<WalkInClientModal />

			<AppConfirmDialog
				open={isDiscardDialogOpen}
				onOpenChange={handleDiscardDialogOpenChange}
				title={discardDialogMeta.title}
				description={discardDialogMeta.description}
				confirmLabel={discardDialogMeta.confirmLabel}
				cancelLabel={discardDialogMeta.cancelLabel}
				variant="destructive"
				onConfirm={confirmDiscardChanges}
			/>
		</>
	);
}
