import { Syringe } from "lucide-react";
import { useVaccinationRecordFormContext } from "#/client/features/encounters/contexts/vaccination-record-form.context";
import { AppAlert } from "#/client/shared/components/app-alert";
import { GhostBadge } from "#/client/shared/components/app-badge";
import { AppConfirmDialog } from "#/client/shared/components/app-confirm-dialog";
import {
	AppSheetContent,
	AppSheetDescription,
	AppSheetHeader,
	AppSheetTitle,
} from "#/client/shared/components/app-sheet";
import { formatShortThaiDate } from "#/client/shared/helpers/clinical-vaccine-display.helper";
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";
import { VaccinationRecordClinicalFieldset } from "./vaccination-record-clinical-fieldset";
import { VaccinationRecordInventoryFieldset } from "./vaccination-record-inventory-fieldset";
import { VaccinationRecordNextPlanFieldset } from "./vaccination-record-next-plan-fieldset";
import { VaccinationRecordProviderFieldset } from "./vaccination-record-provider-fieldset";
import { VaccinationRecordSheetFooter } from "./vaccination-record-sheet-footer";
import { VaccinationRecordSourceFieldset } from "./vaccination-record-source-fieldset";

export function VaccinationRecordSheetShell() {
	const {
		formId,
		form,
		open,
		onOpenChange,
		isDiscardDialogOpen,
		setIsDiscardDialogOpen,
		confirmDiscardAndClose,
		isFulfillPlanMode,
		planTarget,
		petName,
		petCode,
		safetyWarnings,
		submitError,
		clearSubmitError,
		isSubmitting,
	} = useVaccinationRecordFormContext();

	return (
		<>
			<Sheet open={open} onOpenChange={onOpenChange}>
				<AppSheetContent
					showCloseButton={!isSubmitting}
					className="flex flex-col gap-0 p-0"
				>
					<AppSheetHeader className="gap-2 p-4 md:p-6">
						<div className="flex flex-wrap items-center gap-2 pr-8">
							<AppSheetTitle icon={Syringe}>
								{isFulfillPlanMode
									? "บันทึกการฉีดวัคซีนตามแผน"
									: "บันทึกการให้วัคซีน / ป้องกันโรค"}
							</AppSheetTitle>
							<GhostBadge className="text-xs tabular-nums">
								{petCode}
							</GhostBadge>
						</div>
						<AppSheetDescription className="leading-relaxed">
							บันทึกข้อมูลเข้าสมุดวัคซีนของ {petName}{" "}
							พร้อมเชื่อมรายการบริการและการติดตามนัดหมาย
						</AppSheetDescription>
					</AppSheetHeader>

					<div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-6 md:px-6">
						{isFulfillPlanMode && planTarget ? (
							<AppAlert
								alertType="info"
								title={`ฉีดตามแผน: ${planTarget.itemName}`}
								description={`กำหนดเดิม ${formatShortThaiDate(planTarget.plannedDueDate)} · เมื่อบันทึกสำเร็จ ระบบจะปรับสถานะแผนเดิมเป็นเสร็จสิ้นและอัปเดตตารางติดตามอัตโนมัติ`}
							/>
						) : null}

						{safetyWarnings.map((warning) => (
							<AppAlert
								key={warning.key}
								alertType={warning.level === "exact" ? "negative" : "warning"}
								title={warning.title}
								description={warning.summary}
							/>
						))}

						{submitError ? (
							<AppAlert
								alertType="negative"
								title="ไม่สามารถบันทึกการให้วัคซีนได้"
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
							<VaccinationRecordSourceFieldset />
							<VaccinationRecordInventoryFieldset />
							<VaccinationRecordClinicalFieldset />
							<VaccinationRecordProviderFieldset />
							<VaccinationRecordNextPlanFieldset />
						</form>
					</div>

					<VaccinationRecordSheetFooter />
				</AppSheetContent>
			</Sheet>

			<AppConfirmDialog
				open={isDiscardDialogOpen}
				onOpenChange={setIsDiscardDialogOpen}
				title="ต้องการละทิ้งข้อมูลบันทึกวัคซีนหรือไม่?"
				description="ข้อมูลการฉีดวัคซีนหรือการเบิกคลังที่กรอกไว้จะไม่ถูกบันทึก"
				confirmLabel="ละทิ้งข้อมูล"
				cancelLabel="กลับไปกรอกต่อ"
				variant="destructive"
				onConfirm={confirmDiscardAndClose}
			/>
		</>
	);
}
