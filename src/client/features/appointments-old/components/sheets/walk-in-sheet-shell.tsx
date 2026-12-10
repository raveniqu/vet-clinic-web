import { UserRoundPlus } from "lucide-react";
import { useWalkInSheet } from "#/client/features/appointments-old/hooks/use-walk-in-sheet";
import { useWalkInSheetVisibility } from "#/client/features/appointments-old/hooks/use-walk-in-standard-bridge";
import { AppConfirmDialog } from "#/client/shared/components/app-confirm-dialog";
import {
	AppSheetContent,
	AppSheetDescription,
	AppSheetHeader,
	AppSheetTitle,
} from "#/client/shared/components/app-sheet";
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";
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
				<AppSheetContent>
					<AppSheetHeader>
						<AppSheetTitle icon={UserRoundPlus}>รับคิว Walk-in</AppSheetTitle>
						<AppSheetDescription>
							เลือกสัตว์เลี้ยงและระบุอาการเบื้องต้น เพื่อออกบัตรคิวประจำวัน (ไม่ต้องวัด Vitals
							ในขั้นตอนนี้)
						</AppSheetDescription>
					</AppSheetHeader>

					<div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 py-4 sm:px-6">
						<WalkInPetSection />
						<WalkInIntakeSection />
					</div>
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
