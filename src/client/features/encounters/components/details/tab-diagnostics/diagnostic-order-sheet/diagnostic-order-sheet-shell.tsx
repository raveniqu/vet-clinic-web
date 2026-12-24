import { FlaskConical } from "lucide-react";
import { DiagnosticOrderCatalogFieldset } from "#/client/features/encounters/components/details/tab-diagnostics/diagnostic-order-sheet/diagnostic-order-catalog-fieldset";
import { DiagnosticOrderDetailsFieldset } from "#/client/features/encounters/components/details/tab-diagnostics/diagnostic-order-sheet/diagnostic-order-details-fieldset";
import { DiagnosticOrderSheetFooter } from "#/client/features/encounters/components/details/tab-diagnostics/diagnostic-order-sheet/diagnostic-order-sheet-footer";
import { useDiagnosticOrderFormContext } from "#/client/features/encounters/contexts/diagnostic-order-form.context";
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

export function DiagnosticOrderSheetShell() {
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
		canManageNewOrders,
		isSubmitting,
		submitError,
		clearSubmitError,
	} = useDiagnosticOrderFormContext();

	return (
		<>
			<Sheet open={open} onOpenChange={onOpenChange}>
				<AppSheetContent
					showCloseButton={!isSubmitting}
					className="flex flex-col gap-0 p-0"
				>
					<AppSheetHeader className="gap-2 p-4 md:p-6">
						<div className="flex flex-wrap items-center gap-2 pr-8">
							<AppSheetTitle icon={FlaskConical}>
								สั่งตรวจทางห้องปฏิบัติการและภาพวินิจฉัย
							</AppSheetTitle>
							<GhostBadge className="text-xs tabular-nums">
								{petCode}
							</GhostBadge>
						</div>
						<AppSheetDescription className="leading-relaxed">
							เลือกรายการตรวจสำหรับ {petName} ได้หลายรายการพร้อมกันในครั้งเดียว
							ระบบอ้างอิงราคาต่อหน่วยจากบริการกลางของคลินิกอัตโนมัติ
						</AppSheetDescription>
					</AppSheetHeader>

					<div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-6 md:px-6">
						{!canManageNewOrders ? (
							<AppAlert
								alertType="warning"
								title="เคสปิดแล้วหรือบทบาทปัจจุบันไม่มีสิทธิ์สั่งตรวจ"
								description="เฉพาะสัตวแพทย์หรือเจ้าของคลินิกที่สามารถสั่งตรวจในเคสที่กำลังดำเนินการได้"
							/>
						) : null}

						{submitError ? (
							<AppAlert
								alertType="negative"
								title="ไม่สามารถสร้างคำสั่งตรวจได้"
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
							<DiagnosticOrderCatalogFieldset />
							<DiagnosticOrderDetailsFieldset />
						</form>
					</div>

					<DiagnosticOrderSheetFooter />
				</AppSheetContent>
			</Sheet>

			<AppConfirmDialog
				open={isDiscardDialogOpen}
				onOpenChange={setIsDiscardDialogOpen}
				title="ต้องการละทิ้งรายการสั่งตรวจที่เลือกไว้หรือไม่?"
				description="รายการตรวจวินิจฉัยและข้อบ่งชี้ที่กรอกไว้จะไม่ถูกบันทึก"
				confirmLabel="ละทิ้งข้อมูล"
				cancelLabel="กลับไปเลือกต่อ"
				variant="destructive"
				onConfirm={confirmDiscardAndClose}
			/>
		</>
	);
}
