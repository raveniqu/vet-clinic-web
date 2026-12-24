import { Activity } from "lucide-react";
import { AnesthesiaLogMetricsFieldset } from "#/client/features/encounters/components/details/tab-surgery/anesthesia-log-sheet/anesthesia-log-metrics-fieldset";
import { AnesthesiaLogSheetFooter } from "#/client/features/encounters/components/details/tab-surgery/anesthesia-log-sheet/anesthesia-log-sheet-footer";
import { useAnesthesiaLogFormContext } from "#/client/features/encounters/contexts/anesthesia-log-form.context";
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

export function AnesthesiaLogSheetShell() {
	const {
		open,
		surgery,
		actorName,
		formId,
		form,
		submitError,
		isSubmitting,
		handleSheetOpenChange,
		isDiscardDialogOpen,
		setIsDiscardDialogOpen,
		confirmDiscardAndClose,
	} = useAnesthesiaLogFormContext();

	return (
		<>
			<Sheet open={open} onOpenChange={handleSheetOpenChange}>
				<AppSheetContent
					showCloseButton={!isSubmitting}
					className="flex flex-col gap-0 p-0"
				>
					<AppSheetHeader className="gap-2 p-4 md:p-6">
						<div className="flex flex-wrap items-center gap-2 pr-8">
							<AppSheetTitle icon={Activity}>
								บันทึกสัญญาณชีพเฝ้าระวังยาสลบ
							</AppSheetTitle>
							{surgery ? (
								<GhostBadge className="tabular-nums">
									{surgery.surgeryNumber}
								</GhostBadge>
							) : null}
						</div>
						<AppSheetDescription className="leading-relaxed">
							{surgery
								? `บันทึกค่าเฝ้าระวังระหว่างดำเนินการสำหรับ "${surgery.procedureName}" · ผู้บันทึก: ${actorName}`
								: "บันทึกสัญญาณชีพตามช่วงเวลา"}
						</AppSheetDescription>
					</AppSheetHeader>

					<div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-6 md:px-6">
						{submitError ? (
							<AppAlert
								alertType="negative"
								title="ไม่สามารถบันทึกค่าเฝ้าระวังได้"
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
							<AnesthesiaLogMetricsFieldset />
						</form>
					</div>

					<AnesthesiaLogSheetFooter />
				</AppSheetContent>
			</Sheet>

			<AppConfirmDialog
				open={isDiscardDialogOpen}
				onOpenChange={setIsDiscardDialogOpen}
				title="ต้องการละทิ้งค่าเฝ้าระวังที่กรอกไว้หรือไม่?"
				description="ค่าสัญญาณชีพและหมายเหตุที่กรอกไว้จะไม่ถูกบันทึก"
				confirmLabel="ละทิ้งข้อมูล"
				cancelLabel="กลับไปกรอกต่อ"
				variant="destructive"
				onConfirm={confirmDiscardAndClose}
			/>
		</>
	);
}
