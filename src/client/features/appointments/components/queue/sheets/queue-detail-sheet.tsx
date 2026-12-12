import { useQueueDetailSheet } from "#/client/features/appointments/hooks/queue/use-queue-detail-sheet";
import { AppConfirmDialog } from "#/client/shared/components/app-confirm-dialog";
import { AppSheetContent } from "#/client/shared/components/app-sheet";
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";
import { QueueDetailEditForm } from "../form/queue-detail-edit-form";
import { QueueDetailAppointmentSection } from "./queue-detail-appointment-section";
import { QueueDetailAuditSection } from "./queue-detail-audit-section";
import { QueueDetailCompleteProfile } from "./queue-detail-complete-profile";
import { QueueDetailIntakeCard } from "./queue-detail-intake-card";
import { QueueDetailSheetFooter } from "./queue-detail-sheet-footer";
import { QueueDetailSheetHeader } from "./queue-detail-sheet-header";
import { QueueDetailSheetSafetyAlert } from "./queue-detail-sheet-safety-alert";
import { QueueDetailTimelineSection } from "./queue-detail-timeline-section";

export function QueueDetailSheet() {
	const {
		isOpen,
		hasEntry,
		isEditMode,
		handleOpenChange,
		isDiscardDialogOpen,
		discardDialogTitle,
		discardDialogDescription,
		handleDiscardDialogOpenChange,
		confirmDiscardChanges,
	} = useQueueDetailSheet();
	return (
		<>
			<Sheet open={isOpen} onOpenChange={handleOpenChange}>
				<AppSheetContent className="flex h-full flex-col gap-0 bg-background p-0">
					<QueueDetailSheetHeader />
					{hasEntry ? (
						<>
							<div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6">
								{isEditMode ? (
									<QueueDetailEditForm />
								) : (
									<div className="flex flex-col gap-6">
										<QueueDetailSheetSafetyAlert />
										<QueueDetailCompleteProfile />
										<QueueDetailIntakeCard />
										<QueueDetailAppointmentSection />
										<QueueDetailTimelineSection />
										<QueueDetailAuditSection />
									</div>
								)}
							</div>
							<QueueDetailSheetFooter />
						</>
					) : null}
				</AppSheetContent>
			</Sheet>
			<AppConfirmDialog
				open={isDiscardDialogOpen}
				onOpenChange={handleDiscardDialogOpenChange}
				title={discardDialogTitle}
				description={discardDialogDescription}
				confirmLabel="ละทิ้งการแก้ไข"
				cancelLabel="แก้ไขต่อ"
				variant="destructive"
				onConfirm={confirmDiscardChanges}
			/>
		</>
	);
}
