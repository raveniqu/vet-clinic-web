import { ReceiptText } from "lucide-react";
import { CostEstimateItemsFieldset } from "#/client/features/encounters/components/details/tab-surgery/cost-estimate-sheet/cost-estimate-items-fieldset";
import { CostEstimateSheetFooter } from "#/client/features/encounters/components/details/tab-surgery/cost-estimate-sheet/cost-estimate-sheet-footer";
import { CostEstimateSummaryFieldset } from "#/client/features/encounters/components/details/tab-surgery/cost-estimate-sheet/cost-estimate-summary-fieldset";
import { useCostEstimateFormContext } from "#/client/features/encounters/contexts/cost-estimate-form.context";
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

export function CostEstimateSheetShell() {
	const {
		open,
		formId,
		form,
		encounter,
		submitError,
		isSubmitting,
		handleSheetOpenChange,
		isDiscardDialogOpen,
		setIsDiscardDialogOpen,
		confirmDiscardAndClose,
	} = useCostEstimateFormContext();

	return (
		<>
			<Sheet open={open} onOpenChange={handleSheetOpenChange}>
				<AppSheetContent
					showCloseButton={!isSubmitting}
					className="flex flex-col gap-0 p-0"
				>
					<AppSheetHeader className="gap-2 p-4 md:p-6">
						<div className="flex flex-wrap items-center gap-2 pr-8">
							<AppSheetTitle icon={ReceiptText}>
								สร้างใบประเมินค่ารักษาเบื้องต้น
							</AppSheetTitle>
							<GhostBadge className="tabular-nums">
								{encounter.petCode}
							</GhostBadge>
						</div>
						<AppSheetDescription className="leading-relaxed">
							ระบุรายการบริการผ่าตัดและค่ายาประมาณการให้เจ้าของ {encounter.petName}{" "}
							พิจารณา (ไม่ผูกมัดทางบัญชีจนกว่าจะคิดเงินจริง)
						</AppSheetDescription>
					</AppSheetHeader>

					<div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-6 md:px-6">
						{submitError ? (
							<AppAlert
								alertType="negative"
								title="ไม่สามารถบันทึกใบประเมินค่ารักษาได้"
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
							<CostEstimateItemsFieldset />
							<CostEstimateSummaryFieldset />
						</form>
					</div>

					<CostEstimateSheetFooter />
				</AppSheetContent>
			</Sheet>

			<AppConfirmDialog
				open={isDiscardDialogOpen}
				onOpenChange={setIsDiscardDialogOpen}
				title="ต้องการละทิ้งใบประเมินค่ารักษาที่กำลังจัดทำหรือไม่?"
				description="รายการบริการและราคาที่ปรับแก้ไว้จะไม่ถูกบันทึก"
				confirmLabel="ละทิ้งข้อมูล"
				cancelLabel="กลับไปแก้ไขต่อ"
				variant="destructive"
				onConfirm={confirmDiscardAndClose}
			/>
		</>
	);
}
