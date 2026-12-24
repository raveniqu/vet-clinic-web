import { Scissors } from "lucide-react";
import { SurgeryRecordNotesFieldset } from "#/client/features/encounters/components/details/tab-surgery/surgery-record-sheet/surgery-record-notes-fieldset";
import { SurgeryRecordProcedureFieldset } from "#/client/features/encounters/components/details/tab-surgery/surgery-record-sheet/surgery-record-procedure-fieldset";
import { SurgeryRecordSheetFooter } from "#/client/features/encounters/components/details/tab-surgery/surgery-record-sheet/surgery-record-sheet-footer";
import { SurgeryRecordTeamAnesthesiaFieldset } from "#/client/features/encounters/components/details/tab-surgery/surgery-record-sheet/surgery-record-team-anesthesia-fieldset";
import { useSurgeryRecordFormContext } from "#/client/features/encounters/contexts/surgery-record-form.context";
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

export function SurgeryRecordSheetShell() {
	const {
		open,
		isEditMode,
		surgeryNumber,
		formId,
		form,
		encounter,
		submitError,
		isSubmitting,
		handleSheetOpenChange,
		isDiscardDialogOpen,
		setIsDiscardDialogOpen,
		confirmDiscardAndClose,
	} = useSurgeryRecordFormContext();

	return (
		<>
			<Sheet open={open} onOpenChange={handleSheetOpenChange}>
				<AppSheetContent
					showCloseButton={!isSubmitting}
					className="flex flex-col gap-0 p-0"
				>
					<AppSheetHeader className="gap-2 p-4 md:p-6">
						<div className="flex flex-wrap items-center gap-2 pr-8">
							<AppSheetTitle icon={Scissors}>
								{isEditMode
									? "แก้ไขรายละเอียดบันทึกการผ่าตัด"
									: "เริ่มบันทึกการผ่าตัดหรือหัตถการ"}
							</AppSheetTitle>
							{surgeryNumber ? (
								<GhostBadge className="tabular-nums">
									{surgeryNumber}
								</GhostBadge>
							) : (
								<GhostBadge className="tabular-nums">
									{encounter.petCode}
								</GhostBadge>
							)}
						</div>
						<AppSheetDescription className="leading-relaxed">
							{isEditMode
								? `ปรับปรุงรายละเอียดการผ่าตัด ทีมงาน ยาสลบ และบันทึกพักฟื้นของ ${encounter.petName}`
								: `เลือกบริการผ่าตัด ตรวจเช็กใบยินยอมตามเกณฑ์ความเสี่ยง และเชื่อมค่าบริการของ ${encounter.petName} เข้าสู่รายการคิดเงิน`}
						</AppSheetDescription>
					</AppSheetHeader>

					<div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-6 md:px-6">
						{submitError ? (
							<AppAlert
								alertType="negative"
								title="ไม่สามารถบันทึกข้อมูลการผ่าตัดได้"
								description={submitError}
							/>
						) : null}

						<form
							id={formId}
							noValidate
							onSubmit={(event) => {
								event.preventDefault();
								event.stopPropagation();
								void form.handleSubmit();
							}}
							className="flex flex-col gap-6 p-px"
						>
							<SurgeryRecordProcedureFieldset />
							<SurgeryRecordTeamAnesthesiaFieldset />
							<SurgeryRecordNotesFieldset />
						</form>
					</div>

					<SurgeryRecordSheetFooter />
				</AppSheetContent>
			</Sheet>

			<AppConfirmDialog
				open={isDiscardDialogOpen}
				onOpenChange={setIsDiscardDialogOpen}
				title="ต้องการละทิ้งบันทึกการผ่าตัดที่กำลังกรอกหรือไม่?"
				description="รายละเอียดการผ่าตัดและบันทึกที่ยังไม่บันทึกจะหายไป"
				confirmLabel="ละทิ้งข้อมูล"
				cancelLabel="กลับไปแก้ไขต่อ"
				variant="destructive"
				onConfirm={confirmDiscardAndClose}
			/>
		</>
	);
}
