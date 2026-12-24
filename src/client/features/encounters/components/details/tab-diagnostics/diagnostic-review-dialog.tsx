import { CheckCircle2, FilePenLine, FlaskConical, Loader2 } from "lucide-react";
import { useDiagnosticReviewDialog } from "#/client/features/encounters/hooks/use-diagnostic-review-dialog";
import { AppAlert } from "#/client/shared/components/app-alert";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/client/shared/shadcn/components/ui/dialog";

export function DiagnosticReviewDialog() {
	const {
		open,
		order,
		form,
		isClosedEncounter,
		criticalParameters,
		isPending,
		submitError,
		onOpenChange,
		closeDialog,
		openResultEditorInstead,
		jumpToAmendmentsAfterClose,
	} = useDiagnosticReviewDialog();

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent
				showCloseButton={!isPending}
				className="flex flex-col gap-4 sm:max-w-lg"
			>
				<form
					className="flex flex-col gap-4"
					onSubmit={(event) => {
						event.preventDefault();
						event.stopPropagation();
						void form.handleSubmit();
					}}
				>
					<DialogHeader className="gap-2">
						<DialogTitle className="flex items-center gap-2 text-base sm:text-lg">
							<CheckCircle2
								className="size-5 text-primary"
								aria-hidden="true"
							/>
							<span>
								{isClosedEncounter
									? "ยืนยันรับรองผลตรวจภายหลังปิดเคส"
									: "ยืนยันรับรองผลตรวจวินิจฉัย"}
							</span>
						</DialogTitle>
						<DialogDescription className="text-sm leading-relaxed">
							{order
								? `${order.orderNumber} · ${order.diagnosticName} หลังรับรองผลแล้วรายการผลตรวจจะถูกล็อกเพื่อเป็นหลักฐานเวชระเบียน`
								: "ตรวจสอบสรุปผลก่อนยืนยันรับรองผล"}
						</DialogDescription>
					</DialogHeader>

					{criticalParameters.length > 0 ? (
						<AppAlert
							alertType="negative"
							title="พบค่าตรวจระดับวิกฤตเร่งด่วน"
							description={`ค่าที่ต้องเฝ้าระวัง: ${criticalParameters
								.map(
									(item) =>
										`${item.parameterName} (${item.resultValue}${item.unit ? ` ${item.unit}` : ""})`,
								)
								.join(", ")}`}
						/>
					) : null}

					{isClosedEncounter ? (
						<AppAlert
							alertType="warning"
							title="เคสนี้ลงนามปิดไปแล้ว"
							description={
								<div className="flex flex-wrap items-center justify-between gap-2">
									<span className="leading-relaxed">
										การรับรองผลจะบันทึกเฉพาะรายการตรวจนี้โดยไม่ปลดล็อกบันทึกเวชระเบียนเดิม
										หากผลตรวจเปลี่ยนแนวทางรักษาให้บันทึกแก้ไขย้อนหลังเพิ่ม
									</span>
									<Button
										type="button"
										size="xs"
										variant="outline"
										onClick={jumpToAmendmentsAfterClose}
									>
										<FilePenLine data-icon="inline-start" aria-hidden="true" />
										<span>ไปยังเอกสารและการแก้ไขย้อนหลัง</span>
									</Button>
								</div>
							}
						/>
					) : null}

					{submitError ? (
						<AppAlert
							alertType="negative"
							title="ไม่สามารถรับรองผลตรวจได้"
							description={submitError}
						/>
					) : null}

					<form.AppForm>
						<form.AppField name="reviewSummaryNotes">
							{(field) => (
								<field.TextareaField
									label="คำอ่านและสรุปผลตรวจสำหรับรับรองผล (ถ้ามี)"
									rows={3}
									disabled={isPending}
									placeholder="ระบุข้อสรุปผลตรวจหรือคำแนะนำทางคลินิกประกอบการรับรองผล..."
									className="leading-relaxed"
								/>
							)}
						</form.AppField>
					</form.AppForm>

					<DialogFooter className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
						<div className="flex flex-wrap items-center gap-2">
							<Button
								type="button"
								variant="ghost"
								className={BUTTON_TRANSLUCENT_HOVER}
								disabled={isPending}
								onClick={closeDialog}
							>
								ย้อนกลับ
							</Button>

							<Button
								type="button"
								size="sm"
								variant="outline"
								className={BUTTON_TRANSLUCENT_HOVER}
								disabled={isPending}
								onClick={openResultEditorInstead}
							>
								<FlaskConical data-icon="inline-start" aria-hidden="true" />
								<span>แก้ไขผลก่อนรับรอง</span>
							</Button>
						</div>

						<Button type="submit" size="sm" disabled={isPending}>
							{isPending ? (
								<>
									<Loader2
										className="animate-spin"
										data-icon="inline-start"
										aria-hidden="true"
									/>
									<span>กำลังรับรองผล...</span>
								</>
							) : (
								<>
									<CheckCircle2 data-icon="inline-start" aria-hidden="true" />
									<span>ยืนยันรับรองผลตรวจ</span>
								</>
							)}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
