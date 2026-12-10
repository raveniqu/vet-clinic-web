import { useQueueDetailSheet } from "#/client/features/appointments-old/hooks/use-queue-detail-sheet";
import { AppConfirmDialog } from "#/client/shared/components/app-confirm-dialog";
import { AppSheetContent } from "#/client/shared/components/app-sheet";
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";
import { QueueDetailAppointmentSection } from "./queue-detail-appointment-section";
import { QueueDetailAuditSection } from "./queue-detail-audit-section";
import { QueueDetailCompleteProfileForm } from "./queue-detail-complete-profile-form";
import { QueueDetailEditForm } from "./queue-detail-edit-form";
import { QueueDetailFooter } from "./queue-detail-footer";
import { QueueDetailHeader } from "./queue-detail-header";
import { QueueDetailIntakeCard } from "./queue-detail-intake-card";
import { QueueDetailSafetyAlert } from "./queue-detail-safety-alert";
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
				<AppSheetContent className="flex h-full w-full! flex-col gap-0 p-0">
					<QueueDetailHeader />

					{hasEntry ? (
						<>
							<div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6">
								{isEditMode ? (
									<QueueDetailEditForm />
								) : (
									<div className="flex flex-col gap-6">
										<QueueDetailSafetyAlert />
										<QueueDetailCompleteProfileForm />
										<QueueDetailIntakeCard />
										<QueueDetailAppointmentSection />
										<QueueDetailTimelineSection />
										<QueueDetailAuditSection />
									</div>
								)}
							</div>
							<QueueDetailFooter />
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
