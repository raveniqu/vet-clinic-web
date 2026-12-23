import { ShieldAlert } from "lucide-react";
import { useAllergyRecordFormContext } from "#/client/features/encounters/contexts/allergy-record-form.context";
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
import { AllergyRecordAdditionalFieldset } from "./allergy-record-additional-fieldset";
import { AllergyRecordDetailsFieldset } from "./allergy-record-details-fieldset";
import { AllergyRecordSheetFooter } from "./allergy-record-sheet-footer";
import { AllergyRecordVerificationFieldset } from "./allergy-record-verification-fieldset";

export function AllergyRecordSheetShell() {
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
		hasIntakePrefill,
		isSubmitting,
		submitError,
		clearSubmitError,
	} = useAllergyRecordFormContext();

	return (
		<>
			<Sheet open={open} onOpenChange={onOpenChange}>
				<AppSheetContent
					showCloseButton={!isSubmitting}
					className="flex flex-col gap-0 p-0"
				>
					<AppSheetHeader className="gap-2 p-4 md:p-6">
						<div className="flex flex-wrap items-center gap-2 pr-8">
							<AppSheetTitle icon={ShieldAlert}>
								บันทึกประวัติการแพ้ยา อาหาร หรือวัคซีน
							</AppSheetTitle>
							<GhostBadge className="text-xs tabular-nums">
								{petCode}
							</GhostBadge>
						</div>
						<AppSheetDescription className="leading-relaxed">
							ข้อมูลที่บันทึกสำหรับ {petName}{" "}
							จะซิงค์ขึ้นแถบความปลอดภัยและเตือนอัตโนมัติระหว่างการสั่งจ่ายยาทุกครั้ง
						</AppSheetDescription>
					</AppSheetHeader>

					<div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-6 md:px-6">
						{hasIntakePrefill ? (
							<AppAlert
								alertType="info"
								title="ดึงข้อความคัดกรองแรกรับมาให้แล้ว"
								description="กรุณาตรวจสอบชื่อสารก่อแพ้ ลักษณะอาการ และระดับความรุนแรงให้ถูกต้องก่อนบันทึก"
							/>
						) : null}

						{submitError ? (
							<AppAlert
								alertType="negative"
								title="ไม่สามารถบันทึกประวัติการแพ้ได้"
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
							<AllergyRecordDetailsFieldset />
							<AllergyRecordVerificationFieldset />
							<AllergyRecordAdditionalFieldset />
						</form>
					</div>

					<AllergyRecordSheetFooter />
				</AppSheetContent>
			</Sheet>

			<AppConfirmDialog
				open={isDiscardDialogOpen}
				onOpenChange={setIsDiscardDialogOpen}
				title="ต้องการละทิ้งข้อมูลประวัติการแพ้หรือไม่?"
				description="ข้อมูลการแพ้ยาหรือสารก่อภูมิแพ้ที่กรอกไว้จะไม่ถูกบันทึก"
				confirmLabel="ละทิ้งข้อมูล"
				cancelLabel="กลับไปกรอกต่อ"
				variant="destructive"
				onConfirm={confirmDiscardAndClose}
			/>
		</>
	);
}
