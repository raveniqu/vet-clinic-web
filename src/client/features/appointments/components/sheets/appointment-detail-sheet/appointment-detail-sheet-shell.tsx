import { AppointmentDetailCancelDialog } from "#/client/features/appointments/components/dialogs/appointment-detail-cancel-dialog";
import { AppointmentDetailConfirmationDialog } from "#/client/features/appointments/components/dialogs/appointment-detail-confirmation-dialog";
import { AppointmentDetailNoShowDialog } from "#/client/features/appointments/components/dialogs/appointment-detail-no-show-dialog";
import { AppointmentDetailReminderDialog } from "#/client/features/appointments/components/dialogs/appointment-detail-reminder-dialog";
import { AppointmentDetailRescheduleDialog } from "#/client/features/appointments/components/dialogs/appointment-detail-reschedule-dialog";
import { AppointmentDetailEditForm } from "#/client/features/appointments/components/form/appointment-detail-edit-form";
import { useAppointmentDetailContext } from "#/client/features/appointments/contexts/appointment/appointment-detail.context";
import { useAppointmentDetailSheet } from "#/client/features/appointments/hooks/appointment/use-appointment-detail-sheet";
import { AppConfirmDialog } from "#/client/shared/components/app-confirm-dialog";
import { AppSheetContent } from "#/client/shared/components/app-sheet";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";
import { AppointmentDetailInfoCard } from "./appointment-detail-info-card";
import { AppointmentDetailSheetFooter } from "./appointment-detail-sheet-footer";
import { AppointmentDetailSheetHeader } from "./appointment-detail-sheet-header";
import { AppointmentDetailTrackingCard } from "./appointment-detail-tracking-card";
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
	const {
		appointment,
		isCompleteCaseDialogOpen,
		setIsCompleteCaseDialogOpen,
		confirmCompleteCase,
	} = useAppointmentDetailContext();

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
									<AppointmentDetailTrackingCard />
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

			<AppConfirmDialog
				open={isCompleteCaseDialogOpen}
				onOpenChange={setIsCompleteCaseDialogOpen}
				title="ยืนยันปิดเคสพร้อมเวชระเบียน?"
				description={
					appointment?.linkedEncounterNumber
						? `การปิดเคสจะปิดเวชระเบียน ${appointment.linkedEncounterNumber} ไปด้วยพร้อมกัน หากยังต้องบันทึกผลตรวจหรือสั่งยาเพิ่ม แนะนำกลับไปดำเนินการที่ห้องตรวจก่อน`
						: "การปิดเคสจะปิดนัดหมายนี้และเวชระเบียนที่เชื่อมอยู่ไปพร้อมกัน"
				}
				confirmLabel="ยืนยันปิดเคส"
				cancelLabel="กลับไปตรวจสอบ"
				variant="default"
				onConfirm={() => void confirmCompleteCase()}
			/>

			<AppointmentDetailConfirmationDialog />
			<AppointmentDetailRescheduleDialog />
			<AppointmentDetailReminderDialog />
			<AppointmentDetailNoShowDialog />
			<AppointmentDetailCancelDialog />
		</>
	);
}
