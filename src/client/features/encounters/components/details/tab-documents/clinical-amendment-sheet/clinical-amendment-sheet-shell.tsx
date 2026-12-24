import { FilePenLine } from "lucide-react";
import { ClinicalAmendmentDetailsFieldset } from "#/client/features/encounters/components/details/tab-documents/clinical-amendment-sheet/clinical-amendment-details-fieldset";
import { ClinicalAmendmentSheetFooter } from "#/client/features/encounters/components/details/tab-documents/clinical-amendment-sheet/clinical-amendment-sheet-footer";
import { ClinicalAmendmentTargetFieldset } from "#/client/features/encounters/components/details/tab-documents/clinical-amendment-sheet/clinical-amendment-target-fieldset";
import { useClinicalAmendmentFormContext } from "#/client/features/encounters/contexts/clinical-amendment-form.context";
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

export function ClinicalAmendmentSheetShell() {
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
	} = useClinicalAmendmentFormContext();

	return (
		<>
			<Sheet open={open} onOpenChange={handleSheetOpenChange}>
				<AppSheetContent
					showCloseButton={!isSubmitting}
					className="flex flex-col gap-0 p-0"
				>
					<AppSheetHeader className="gap-2 p-4 md:p-6">
						<div className="flex flex-wrap items-center gap-2 pr-8">
							<AppSheetTitle icon={FilePenLine}>
								บันทึกแก้ไขเพิ่มเติมเวชระเบียน
							</AppSheetTitle>
							<GhostBadge className="text-xs tabular-nums">
								{encounter.encounterNumber}
							</GhostBadge>
						</div>
						<AppSheetDescription className="leading-relaxed">
							เพิ่มข้อความชี้แจงหรือข้อมูลเพิ่มเติมต่อท้ายเวชระเบียนของ {encounter.petName}{" "}
							หลังจากบันทึกแล้วจะเก็บเป็นหลักฐานถาวรและไม่สามารถแก้ไขหรือลบได้
						</AppSheetDescription>
					</AppSheetHeader>

					<div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-6 md:px-6">
						<AppAlert
							alertType="warning"
							title="บันทึกต่อท้ายถาวร — ไม่สามารถแก้ไขหรือลบย้อนหลังได้"
							description="โปรดตรวจสอบส่วนของเวชระเบียนที่อ้างอิง เหตุผล และเนื้อหาที่ต้องการเพิ่มเติมให้ถูกต้องครบถ้วนก่อนกดบันทึก"
						/>

						{submitError ? (
							<AppAlert
								alertType="negative"
								title="ไม่สามารถบันทึกแก้ไขเพิ่มเติมได้"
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
							<ClinicalAmendmentTargetFieldset />
							<ClinicalAmendmentDetailsFieldset />
						</form>
					</div>

					<ClinicalAmendmentSheetFooter />
				</AppSheetContent>
			</Sheet>

			<AppConfirmDialog
				open={isDiscardDialogOpen}
				onOpenChange={setIsDiscardDialogOpen}
				title="ต้องการละทิ้งบันทึกแก้ไขเพิ่มเติมหรือไม่?"
				description="เหตุผลและรายละเอียดที่พิมพ์ไว้จะไม่ถูกบันทึกลงในประวัติเวชระเบียน"
				confirmLabel="ละทิ้งข้อมูล"
				cancelLabel="กลับไปแก้ไขต่อ"
				variant="destructive"
				onConfirm={confirmDiscardAndClose}
			/>
		</>
	);
}
