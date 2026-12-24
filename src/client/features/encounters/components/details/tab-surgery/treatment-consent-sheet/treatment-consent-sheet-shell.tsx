import { FileSignature } from "lucide-react";
import { TreatmentConsentDetailsFieldset } from "#/client/features/encounters/components/details/tab-surgery/treatment-consent-sheet/treatment-consent-details-fieldset";
import { TreatmentConsentSheetFooter } from "#/client/features/encounters/components/details/tab-surgery/treatment-consent-sheet/treatment-consent-sheet-footer";
import { TreatmentConsentSignatureFieldset } from "#/client/features/encounters/components/details/tab-surgery/treatment-consent-sheet/treatment-consent-signature-fieldset";
import { useTreatmentConsentFormContext } from "#/client/features/encounters/contexts/treatment-consent-form.context";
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

export function TreatmentConsentSheetShell() {
	const {
		open,
		isEditMode,
		isEvidenceOnlyMode,
		consentNumber,
		formId,
		form,
		encounter,
		submitError,
		isSubmitting,
		handleSheetOpenChange,
		isDiscardDialogOpen,
		setIsDiscardDialogOpen,
		confirmDiscardAndClose,
	} = useTreatmentConsentFormContext();

	return (
		<>
			<Sheet open={open} onOpenChange={handleSheetOpenChange}>
				<AppSheetContent
					showCloseButton={!isSubmitting}
					className="flex flex-col gap-0 p-0"
				>
					<AppSheetHeader className="gap-2 p-4 md:p-6">
						<div className="flex flex-wrap items-center gap-2 pr-8">
							<AppSheetTitle icon={FileSignature}>
								{isEditMode
									? "ปรับปรุงใบยินยอมและหลักฐานลายเซ็น"
									: "บันทึกใบยินยอมการรักษาและวางยาสลบ"}
							</AppSheetTitle>
							{consentNumber ? (
								<GhostBadge className="tabular-nums">
									{consentNumber}
								</GhostBadge>
							) : (
								<GhostBadge className="tabular-nums">
									{encounter.petCode}
								</GhostBadge>
							)}
						</div>
						<AppSheetDescription className="leading-relaxed">
							บันทึกผลการอธิบายความเสี่ยง การยินยอมหรือปฏิเสธของเจ้าของ{" "}
							{encounter.ownerName} สำหรับหัตถการของ {encounter.petName}
						</AppSheetDescription>
					</AppSheetHeader>

					<div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-6 md:px-6">
						{isEvidenceOnlyMode ? (
							<AppAlert
								alertType="info"
								title="โหมดผู้ช่วยสัตวแพทย์ — อัปเดตไฟล์หลักฐานลายเซ็น"
								description="ผู้ช่วยสัตวแพทย์สามารถแนบหรือเปลี่ยนไฟล์สแกนลายเซ็นได้ ส่วนข้อความอธิบายความเสี่ยงและผลการตัดสินใจแก้ไขได้โดยสัตวแพทย์เท่านั้น"
							/>
						) : null}

						{submitError ? (
							<AppAlert
								alertType="negative"
								title="ไม่สามารถบันทึกใบยินยอมได้"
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
							<TreatmentConsentDetailsFieldset />
							<TreatmentConsentSignatureFieldset />
						</form>
					</div>

					<TreatmentConsentSheetFooter />
				</AppSheetContent>
			</Sheet>

			<AppConfirmDialog
				open={isDiscardDialogOpen}
				onOpenChange={setIsDiscardDialogOpen}
				title="ต้องการละทิ้งการแก้ไขใบยินยอมหรือไม่?"
				description="ข้อมูลใบยินยอมและไฟล์หลักฐานที่เพิ่งเลือกไว้จะไม่ถูกบันทึก"
				confirmLabel="ละทิ้งข้อมูล"
				cancelLabel="กลับไปแก้ไขต่อ"
				variant="destructive"
				onConfirm={confirmDiscardAndClose}
			/>
		</>
	);
}
