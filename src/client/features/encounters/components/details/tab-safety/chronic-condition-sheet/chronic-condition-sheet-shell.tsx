import { HeartPulse } from "lucide-react";
import { useChronicConditionFormContext } from "#/client/features/encounters/contexts/chronic-condition-form.context";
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
import { ChronicConditionDiagnosisFieldset } from "./chronic-condition-diagnosis-fieldset";
import { ChronicConditionInfoFieldset } from "./chronic-condition-info-fieldset";
import { ChronicConditionSheetFooter } from "./chronic-condition-sheet-footer";

export function ChronicConditionSheetShell() {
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
	} = useChronicConditionFormContext();

	return (
		<>
			<Sheet open={open} onOpenChange={onOpenChange}>
				<AppSheetContent
					showCloseButton={!isSubmitting}
					className="flex flex-col gap-0 p-0"
				>
					<AppSheetHeader className="gap-2 p-4 md:p-6">
						<div className="flex flex-wrap items-center gap-2 pr-8">
							<AppSheetTitle icon={HeartPulse}>
								บันทึกโรคประจำตัวและภาวะเรื้อรัง
							</AppSheetTitle>
							<GhostBadge className="text-xs tabular-nums">
								{petCode}
							</GhostBadge>
						</div>
						<AppSheetDescription className="leading-relaxed">
							ข้อมูลโรคประจำตัวของ {petName}{" "}
							จะแสดงตลอดทุกเคสเพื่อประกอบการเลือกยาและวางแผนวางยาสลบอย่างปลอดภัย
						</AppSheetDescription>
					</AppSheetHeader>

					<div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-6 md:px-6">
						{hasIntakePrefill ? (
							<AppAlert
								alertType="info"
								title="ดึงข้อความคัดกรองแรกรับมาให้แล้ว"
								description="กรุณาตรวจสอบชื่อโรคประจำตัว แนวทางการดูแล และสถานะทางคลินิกก่อนบันทึก"
							/>
						) : null}

						{submitError ? (
							<AppAlert
								alertType="negative"
								title="ไม่สามารถบันทึกโรคประจำตัวได้"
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
							<ChronicConditionInfoFieldset />
							<ChronicConditionDiagnosisFieldset />
						</form>
					</div>

					<ChronicConditionSheetFooter />
				</AppSheetContent>
			</Sheet>

			<AppConfirmDialog
				open={isDiscardDialogOpen}
				onOpenChange={setIsDiscardDialogOpen}
				title="ต้องการละทิ้งข้อมูลโรคประจำตัวหรือไม่?"
				description="ข้อมูลโรคประจำตัวและแนวทางดูแลที่กรอกไว้จะไม่ถูกบันทึก"
				confirmLabel="ละทิ้งข้อมูล"
				cancelLabel="กลับไปกรอกต่อ"
				variant="destructive"
				onConfirm={confirmDiscardAndClose}
			/>
		</>
	);
}
