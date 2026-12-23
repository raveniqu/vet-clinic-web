import { Activity } from "lucide-react";
import { useRecordVitalSignFormContext } from "#/client/features/encounters/contexts/record-vital-sign-form.context";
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
import { RecordVitalSignSheetFooter } from "./record-vital-sign-sheet-footer";
import { VitalSignAssessmentFieldset } from "./vital-sign-assessment-fieldset";
import { VitalSignNotesFieldset } from "./vital-sign-notes-fieldset";
import { VitalSignPrimaryMetricsFieldset } from "./vital-sign-primary-metrics-fieldset";

export function RecordVitalSignSheetShell() {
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
		canRecordVitalSign,
		isSubmitting,
		submitError,
		clearSubmitError,
	} = useRecordVitalSignFormContext();

	return (
		<>
			<Sheet open={open} onOpenChange={onOpenChange}>
				<AppSheetContent
					showCloseButton={!isSubmitting}
					className="flex flex-col gap-0 p-0"
				>
					<AppSheetHeader className="gap-2 p-4 md:p-6">
						<div className="flex flex-wrap items-center gap-2 pr-8">
							<AppSheetTitle icon={Activity}>บันทึกสัญญาณชีพเพิ่มเติม</AppSheetTitle>
							<GhostBadge className="text-xs tabular-nums">
								{petCode}
							</GhostBadge>
						</div>
						<AppSheetDescription className="leading-relaxed">
							เพิ่มประวัติการวัดสัญญาณชีพล่าสุดให้ {petName} เพื่อติดตามอาการเปลี่ยนแปลงตลอดเคส
						</AppSheetDescription>
					</AppSheetHeader>

					<div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-6 md:px-6">
						{!canRecordVitalSign ? (
							<AppAlert
								alertType="warning"
								title="เคสปิดแล้วหรือไม่สามารถเพิ่มสัญญาณชีพได้"
								description="คุณสามารถดูประวัติสัญญาณชีพเดิมได้เท่านั้น"
							/>
						) : null}

						{submitError ? (
							<AppAlert
								alertType="negative"
								title="ไม่สามารถบันทึกสัญญาณชีพได้"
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
							<VitalSignPrimaryMetricsFieldset />
							<VitalSignAssessmentFieldset />
							<VitalSignNotesFieldset />
						</form>
					</div>

					<RecordVitalSignSheetFooter />
				</AppSheetContent>
			</Sheet>

			<AppConfirmDialog
				open={isDiscardDialogOpen}
				onOpenChange={setIsDiscardDialogOpen}
				title="ต้องการละทิ้งข้อมูลสัญญาณชีพหรือไม่?"
				description="ค่าสัญญาณชีพและการประเมินทางคลินิกที่กรอกไว้จะไม่ถูกบันทึก"
				confirmLabel="ละทิ้งข้อมูล"
				cancelLabel="กลับไปกรอกต่อ"
				variant="destructive"
				onConfirm={confirmDiscardAndClose}
			/>
		</>
	);
}
