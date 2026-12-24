import { FileText } from "lucide-react";
import { MedicalDocumentContentFieldset } from "#/client/features/encounters/components/details/tab-documents/medical-document-sheet/medical-document-content-fieldset";
import { MedicalDocumentSheetFooter } from "#/client/features/encounters/components/details/tab-documents/medical-document-sheet/medical-document-sheet-footer";
import { MedicalDocumentTypeFieldset } from "#/client/features/encounters/components/details/tab-documents/medical-document-sheet/medical-document-type-fieldset";
import { useMedicalDocumentFormContext } from "#/client/features/encounters/contexts/medical-document-form.context";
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

export function MedicalDocumentSheetShell() {
	const {
		open,
		formId,
		form,
		encounter,
		vetLicenseSnapshot,
		submitError,
		clearSubmitError,
		isSubmitting,
		handleSheetOpenChange,
		isDiscardDialogOpen,
		setIsDiscardDialogOpen,
		confirmDiscardAndClose,
	} = useMedicalDocumentFormContext();

	return (
		<>
			<Sheet open={open} onOpenChange={handleSheetOpenChange}>
				<AppSheetContent
					showCloseButton={!isSubmitting}
					className="flex flex-col gap-0 p-0"
				>
					<AppSheetHeader className="gap-2 p-4 md:p-6">
						<div className="flex flex-wrap items-center gap-2 pr-8">
							<AppSheetTitle icon={FileText}>ออกเอกสารทางการแพทย์</AppSheetTitle>
							<GhostBadge className="text-xs tabular-nums">
								{encounter.encounterNumber}
							</GhostBadge>
						</div>
						<AppSheetDescription className="leading-relaxed">
							จัดร่างข้อความเริ่มต้นจากข้อมูลเคสล่าสุดของ {encounter.petName} (เจ้าของ:{" "}
							{encounter.ownerName}) ตรวจปรับแก้ไขได้ก่อนออกเลขที่เอกสารจริง
						</AppSheetDescription>
					</AppSheetHeader>

					<div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-6 md:px-6">
						<AppAlert
							alertType="info"
							title={
								vetLicenseSnapshot
									? `เลขที่ใบอนุญาตที่จะประทับบนเอกสาร: ${vetLicenseSnapshot}`
									: "ยังไม่มีเลขที่ใบอนุญาตประกอบวิชาชีพที่ใช้งานอยู่ในทะเบียนพนักงาน"
							}
							description="ระบบจะบันทึกเลขที่ใบอนุญาตประกอบวิชาชีพการสัตวแพทย์ ณ วันที่ออกเอกสารควบคู่กับชื่อผู้ออกเอกสารไว้เป็นหลักฐานถาวร"
						/>

						{submitError ? (
							<AppAlert
								alertType="negative"
								title="ไม่สามารถออกเอกสารทางการแพทย์ได้"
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
							<MedicalDocumentTypeFieldset />
							<MedicalDocumentContentFieldset />
						</form>
					</div>

					<MedicalDocumentSheetFooter />
				</AppSheetContent>
			</Sheet>

			<AppConfirmDialog
				open={isDiscardDialogOpen}
				onOpenChange={setIsDiscardDialogOpen}
				title="ต้องการละทิ้งร่างเอกสารทางการแพทย์หรือไม่?"
				description="ข้อความเอกสารที่ปรับแก้ไว้ในหน้าต่างนี้จะไม่ถูกออกเป็นเอกสารจริง"
				confirmLabel="ละทิ้งร่างเอกสาร"
				cancelLabel="กลับไปแก้ไขต่อ"
				variant="destructive"
				onConfirm={confirmDiscardAndClose}
			/>
		</>
	);
}
