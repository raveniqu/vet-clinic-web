import { FlaskConical } from "lucide-react";
import { DiagnosticResultAttachmentsFieldset } from "#/client/features/encounters/components/details/tab-diagnostics/diagnostic-result-sheet/diagnostic-result-attachments-fieldset";
import { DiagnosticResultInterpretationFieldset } from "#/client/features/encounters/components/details/tab-diagnostics/diagnostic-result-sheet/diagnostic-result-interpretation-fieldset";
import { DiagnosticResultParametersFieldset } from "#/client/features/encounters/components/details/tab-diagnostics/diagnostic-result-sheet/diagnostic-result-parameters-fieldset";
import { DiagnosticResultSheetFooter } from "#/client/features/encounters/components/details/tab-diagnostics/diagnostic-result-sheet/diagnostic-result-sheet-footer";
import { useDiagnosticResultFormContext } from "#/client/features/encounters/contexts/diagnostic-result-form.context";
import { AppAlert } from "#/client/shared/components/app-alert";
import { GhostBadge, InfoBadge } from "#/client/shared/components/app-badge";
import { AppConfirmDialog } from "#/client/shared/components/app-confirm-dialog";
import {
	AppSheetContent,
	AppSheetDescription,
	AppSheetHeader,
	AppSheetTitle,
} from "#/client/shared/components/app-sheet";
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";

export function DiagnosticResultSheetShell() {
	const {
		formId,
		form,
		open,
		onOpenChange,
		isDiscardDialogOpen,
		setIsDiscardDialogOpen,
		confirmDiscardAndClose,
		order,
		petName,
		petCode,
		isClosedEncounter,
		isVetAssistantMode,
		isImagingOrder,
		typeLabel,
		executionModeLabel,
		isSubmitting,
		submitError,
		clearSubmitError,
	} = useDiagnosticResultFormContext();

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
								{isImagingOrder
									? "บันทึกภาพวินิจฉัยและคำอ่านผล"
									: "บันทึกผลตรวจและแนบไฟล์"}
							</AppSheetTitle>
							<GhostBadge className="text-xs tabular-nums">
								{petCode}
							</GhostBadge>
						</div>
						{order ? (
							<div className="flex flex-wrap items-center gap-2">
								<span className="text-xs font-medium text-muted-foreground tabular-nums">
									{order.orderNumber}
								</span>
								<InfoBadge>{executionModeLabel}</InfoBadge>
								<GhostBadge>{typeLabel}</GhostBadge>
							</div>
						) : null}
						<AppSheetDescription className="leading-relaxed">
							{order
								? `${order.diagnosticName} ของ ${petName}`
								: `บันทึกผลการตรวจให้ ${petName}`}
						</AppSheetDescription>
					</AppSheetHeader>

					<div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-6 md:px-6">
						{isClosedEncounter ? (
							<AppAlert
								alertType="warning"
								title="กำลังบันทึกผลภายหลังปิดเคส"
								description="เคสนี้ปิดไปแล้ว ระบบเปิดให้เพิ่มผลตรวจและไฟล์แนบสำหรับคำสั่งที่ค้างอยู่โดยไม่เปลี่ยนแปลงเวชระเบียนเดิม"
							/>
						) : null}

						{isVetAssistantMode ? (
							<AppAlert
								alertType="info"
								title="สิทธิ์ผู้ช่วยสัตวแพทย์"
								description="หลังบันทึกข้อมูล ระบบจะส่งคำสั่งตรวจไปยังสถานะรอสัตวแพทย์ตรวจผลและรับรองผล"
							/>
						) : null}

						{submitError ? (
							<AppAlert
								alertType="negative"
								title="ไม่สามารถบันทึกผลตรวจได้"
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
							{isImagingOrder ? (
								<>
									<DiagnosticResultAttachmentsFieldset />
									<DiagnosticResultInterpretationFieldset />
									<DiagnosticResultParametersFieldset />
								</>
							) : (
								<>
									<DiagnosticResultParametersFieldset />
									<DiagnosticResultAttachmentsFieldset />
									<DiagnosticResultInterpretationFieldset />
								</>
							)}
						</form>
					</div>

					<DiagnosticResultSheetFooter />
				</AppSheetContent>
			</Sheet>

			<AppConfirmDialog
				open={isDiscardDialogOpen}
				onOpenChange={setIsDiscardDialogOpen}
				title="ต้องการละทิ้งผลตรวจที่กำลังกรอกหรือไม่?"
				description="ค่าผลตรวจ ไฟล์แนบ และคำอ่านที่ยังไม่ได้บันทึกจะหายไปทั้งหมด"
				confirmLabel="ละทิ้งข้อมูล"
				cancelLabel="กลับไปกรอกต่อ"
				variant="destructive"
				onConfirm={confirmDiscardAndClose}
			/>
		</>
	);
}
