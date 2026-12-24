import { CalendarClock } from "lucide-react";
import { FollowUpReasonFieldset } from "#/client/features/encounters/components/details/tab-documents/follow-up-sheet/follow-up-reason-fieldset";
import { FollowUpScheduleFieldset } from "#/client/features/encounters/components/details/tab-documents/follow-up-sheet/follow-up-schedule-fieldset";
import { FollowUpSheetFooter } from "#/client/features/encounters/components/details/tab-documents/follow-up-sheet/follow-up-sheet-footer";
import { useFollowUpFormContext } from "#/client/features/encounters/contexts/follow-up-form.context";
import { AppAlert } from "#/client/shared/components/app-alert";
import { GhostBadge } from "#/client/shared/components/app-badge";
import { AppConfirmDialog } from "#/client/shared/components/app-confirm-dialog";
import {
	AppSheetContent,
	AppSheetDescription,
	AppSheetHeader,
	AppSheetTitle,
} from "#/client/shared/components/app-sheet";
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";

export function FollowUpSheetShell() {
	const {
		open,
		formId,
		form,
		encounter,
		submitError,
		clearSubmitError,
		isSubmitting,
		handleSheetOpenChange,
		isDiscardDialogOpen,
		setIsDiscardDialogOpen,
		confirmDiscardAndClose,
	} = useFollowUpFormContext();

	return (
		<>
			<Sheet open={open} onOpenChange={handleSheetOpenChange}>
				<AppSheetContent
					showCloseButton={!isSubmitting}
					className="flex flex-col gap-0 p-0"
				>
					<AppSheetHeader className="gap-2 p-4 md:p-6">
						<div className="flex flex-wrap items-center gap-2 pr-8">
							<AppSheetTitle icon={CalendarClock}>
								เพิ่มรายการติดตามผลหลังรักษา
							</AppSheetTitle>
							<GhostBadge className="text-xs tabular-nums">
								{encounter.petCode}
							</GhostBadge>
						</div>
						<AppSheetDescription className="leading-relaxed">
							กำหนดประเภทการติดตาม วันที่แนะนำ และเหตุผลสำหรับ {encounter.petName}{" "}
							(เจ้าของ: {encounter.ownerName}) โดยจะซิงค์เข้าหน้าตารางนัดหมายทันที
						</AppSheetDescription>
					</AppSheetHeader>

					<div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-6 md:px-6">
						{submitError ? (
							<AppAlert
								alertType="negative"
								title="ไม่สามารถเพิ่มรายการติดตามผลได้"
								description={submitError}
							/>
						) : null}

						<form
							id={formId}
							noValidate
							onChange={() => clearSubmitError()}
							onSubmit={(event) => {
								event.preventDefault();
								event.stopPropagation();
								void form.handleSubmit();
							}}
							className="flex flex-col gap-6 p-px"
						>
							<FollowUpScheduleFieldset />
							<FollowUpReasonFieldset />
						</form>
					</div>

					<FollowUpSheetFooter />
				</AppSheetContent>
			</Sheet>

			<AppConfirmDialog
				open={isDiscardDialogOpen}
				onOpenChange={setIsDiscardDialogOpen}
				title="ต้องการละทิ้งข้อมูลรายการติดตามผลหรือไม่?"
				description="รายละเอียดที่กรอกไว้สำหรับรายการติดตามผลนี้จะไม่ถูกบันทึก"
				confirmLabel="ละทิ้งข้อมูล"
				cancelLabel="กลับไปแก้ไขต่อ"
				variant="destructive"
				onConfirm={confirmDiscardAndClose}
			/>
		</>
	);
}
