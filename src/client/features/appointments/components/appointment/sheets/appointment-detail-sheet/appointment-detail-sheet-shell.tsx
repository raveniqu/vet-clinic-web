import { AppointmentDetailCancelDialog } from "#/client/features/appointments/components/appointment/dialogs/appointment-detail-cancel-dialog";
import { AppointmentDetailNoShowDialog } from "#/client/features/appointments/components/appointment/dialogs/appointment-detail-no-show-dialog";
import { AppointmentDetailReassignVetDialog } from "#/client/features/appointments/components/appointment/dialogs/appointment-detail-reassign-vet-dialog";
import { AppointmentDetailReminderDialog } from "#/client/features/appointments/components/appointment/dialogs/appointment-detail-reminder-dialog";
import { AppointmentDetailRescheduleDialog } from "#/client/features/appointments/components/appointment/dialogs/appointment-detail-reschedule-dialog";
import { AppointmentDetailEditForm } from "#/client/features/appointments/components/appointment/form/appointment-detail-edit-form";
import { useAppointmentDetailSheet } from "#/client/features/appointments/hooks/appointment/use-appointment-detail-sheet";
import { AppConfirmDialog } from "#/client/shared/components/app-confirm-dialog";
import { AppSheetContent } from "#/client/shared/components/app-sheet";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";
import { AppointmentDetailAuditCard } from "./appointment-detail-audit-card";
import { AppointmentDetailInfoCard } from "./appointment-detail-info-card";
import { AppointmentDetailPdpaCard } from "./appointment-detail-pdpa-card";
import { AppointmentDetailSheetFooter } from "./appointment-detail-sheet-footer";
import { AppointmentDetailSheetHeader } from "./appointment-detail-sheet-header";
import { AppointmentDetailWorkflowStepper } from "./appointment-detail-workflow-stepper";

export function AppointmentDetailSheetShell() {
	const {
		isOpen,
		isEditMode,
		isDiscardDialogOpen,
		setIsDiscardDialogOpen,
		discardTitle,
		discardDescription,
		confirmDiscardEdit,
		handleSheetOpenChange,
	} = useAppointmentDetailSheet();

	return (
		<>
			<Sheet open={isOpen} onOpenChange={handleSheetOpenChange}>
				<AppSheetContent className="flex h-full flex-col gap-0 p-0">
					<AppointmentDetailSheetHeader />

					<Separator />

					<div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">
						<div className="flex flex-col gap-4 p-px">
							{isEditMode ? (
								<AppointmentDetailEditForm />
							) : (
								<>
									<AppointmentDetailWorkflowStepper />
									<AppointmentDetailInfoCard />
									<AppointmentDetailPdpaCard />
									<AppointmentDetailAuditCard />
								</>
							)}
						</div>
					</div>

					<Separator />

					<AppointmentDetailSheetFooter />
				</AppSheetContent>
			</Sheet>

			<AppConfirmDialog
				open={isDiscardDialogOpen}
				onOpenChange={setIsDiscardDialogOpen}
				title={discardTitle}
				description={discardDescription}
				confirmLabel="ละทิ้งการแก้ไข"
				cancelLabel="กลับไปแก้ไขต่อ"
				variant="destructive"
				onConfirm={confirmDiscardEdit}
			/>

			<AppointmentDetailRescheduleDialog />
			<AppointmentDetailReassignVetDialog />
			<AppointmentDetailReminderDialog />
			<AppointmentDetailNoShowDialog />
			<AppointmentDetailCancelDialog />
		</>
	);
}
