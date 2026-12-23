import { TriangleAlert } from "lucide-react";
import { useMedicalAlertFormContext } from "#/client/features/encounters/contexts/medical-alert-form.context";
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
import { MedicalAlertClassificationFieldset } from "./medical-alert-classification-fieldset";
import { MedicalAlertDetailsFieldset } from "./medical-alert-details-fieldset";
import { MedicalAlertSheetFooter } from "./medical-alert-sheet-footer";

export function MedicalAlertSheetShell() {
	const {
		formId,
		form,
		open,
		onOpenChange,
		isDiscardDialogOpen,
		setIsDiscardDialogOpen,
		confirmDiscardAndClose,
		petName,
		petCode,
		isSubmitting,
		submitError,
		clearSubmitError,
	} = useMedicalAlertFormContext();

	return (
		<>
			<Sheet open={open} onOpenChange={onOpenChange}>
				<AppSheetContent
					showCloseButton={!isSubmitting}
					className="flex flex-col gap-0 p-0"
				>
					<AppSheetHeader className="gap-2 p-4 md:p-6">
						<div className="flex flex-wrap items-center gap-2 pr-8">
							<AppSheetTitle icon={TriangleAlert}>
								เพิ่มข้อควรระวังทางการแพทย์สำคัญ
							</AppSheetTitle>
							<GhostBadge className="text-xs tabular-nums">
								{petCode}
							</GhostBadge>
						</div>
						<AppSheetDescription className="leading-relaxed">
							คำเตือนของ {petName}{" "}
							จะซิงค์ขึ้นแถบความปลอดภัยทุกเคสตลอดการมารับบริการในคลินิก
						</AppSheetDescription>
					</AppSheetHeader>

					<div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-6 md:px-6">
						{submitError ? (
							<AppAlert
								alertType="negative"
								title="ไม่สามารถเพิ่มข้อควรระวังได้"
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
							<MedicalAlertClassificationFieldset />
							<MedicalAlertDetailsFieldset />
						</form>
					</div>

					<MedicalAlertSheetFooter />
				</AppSheetContent>
			</Sheet>

			<AppConfirmDialog
				open={isDiscardDialogOpen}
				onOpenChange={setIsDiscardDialogOpen}
				title="ต้องการละทิ้งข้อควรระวังที่กรอกไว้หรือไม่?"
				description="ข้อมูลคำเตือนความปลอดภัยทางการแพทย์ที่กรอกไว้จะไม่ถูกบันทึก"
				confirmLabel="ละทิ้งข้อมูล"
				cancelLabel="กลับไปกรอกต่อ"
				variant="destructive"
				onConfirm={confirmDiscardAndClose}
			/>
		</>
	);
}
