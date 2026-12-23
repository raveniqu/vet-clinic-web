import { CalendarClock } from "lucide-react";
import { useVaccinationPlanFormContext } from "#/client/features/encounters/contexts/vaccination-plan-form.context";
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
import { VaccinationPlanDetailsFieldset } from "./vaccination-plan-details-fieldset";
import { VaccinationPlanSheetFooter } from "./vaccination-plan-sheet-footer";
import { VaccinationPlanWindowFieldset } from "./vaccination-plan-window-fieldset";

export function VaccinationPlanSheetShell() {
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
		safetyWarnings,
		submitError,
		clearSubmitError,
		isSubmitting,
	} = useVaccinationPlanFormContext();

	return (
		<>
			<Sheet open={open} onOpenChange={onOpenChange}>
				<AppSheetContent
					showCloseButton={!isSubmitting}
					className="flex flex-col gap-0 p-0"
				>
					<AppSheetHeader className="gap-2 p-4 md:p-6">
						<div className="flex flex-wrap items-center gap-2 pr-8">
							<AppSheetTitle icon={CalendarClock}>
								วางแผนวัคซีน / โปรแกรมป้องกันโรคล่วงหน้า
							</AppSheetTitle>
							<GhostBadge className="text-xs tabular-nums">
								{petCode}
							</GhostBadge>
						</div>
						<AppSheetDescription className="leading-relaxed">
							แผนที่สร้างสำหรับ {petName}{" "}
							จะถูกเชื่อมเข้าสมุดวัคซีนและกระดานติดตามนัดหมายอัตโนมัติ
						</AppSheetDescription>
					</AppSheetHeader>

					<div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-6 md:px-6">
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
								title="ไม่สามารถบันทึกแผนวัคซีนได้"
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
							<VaccinationPlanDetailsFieldset />
							<VaccinationPlanWindowFieldset />
						</form>
					</div>

					<VaccinationPlanSheetFooter />
				</AppSheetContent>
			</Sheet>

			<AppConfirmDialog
				open={isDiscardDialogOpen}
				onOpenChange={setIsDiscardDialogOpen}
				title="ต้องการละทิ้งแผนวัคซีนที่กรอกไว้หรือไม่?"
				description="ข้อมูลการวางแผนวัคซีนหรือโปรแกรมป้องกันโรคที่กรอกไว้จะไม่ถูกบันทึก"
				confirmLabel="ละทิ้งข้อมูล"
				cancelLabel="กลับไปกรอกต่อ"
				variant="destructive"
				onConfirm={confirmDiscardAndClose}
			/>
		</>
	);
}
