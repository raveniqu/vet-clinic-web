import { Loader2, TriangleAlert } from "lucide-react";
import { useAdverseReactionDialog } from "#/client/features/encounters/hooks/use-adverse-reaction-dialog";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	AppFieldDescription,
	AppFieldLabel,
} from "#/client/shared/components/app-field";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { AppToggleGroupItem } from "#/client/shared/components/app-toggle-group";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/client/shared/shadcn/components/ui/dialog";
import { Switch } from "#/client/shared/shadcn/components/ui/switch";
import { ToggleGroup } from "#/client/shared/shadcn/components/ui/toggle-group";

export function AdverseReactionDialog() {
	const {
		open,
		target,
		isClosedCase,
		encounterNumber,
		form,
		severityOptions,
		isPending,
		submitError,
		clearSubmitError,
		onOpenChange,
		closeDialog,
	} = useAdverseReactionDialog();

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent
				showCloseButton={!isPending}
				className="flex flex-col gap-4 sm:max-w-lg"
			>
				<form
					className="flex flex-col gap-4"
					onChange={() => clearSubmitError()}
					onSubmit={(event) => {
						event.preventDefault();
						event.stopPropagation();
						void form.handleSubmit();
					}}
				>
					<DialogHeader>
						<DialogTitle className="flex items-center gap-2 text-base sm:text-lg">
							<TriangleAlert
								className="size-5 text-destructive"
								aria-hidden="true"
							/>
							<span>รายงานอาการไม่พึงประสงค์หลังฉีดวัคซีน</span>
						</DialogTitle>
						<DialogDescription className="text-sm leading-relaxed">
							{target
								? `รายการ: "${target.itemName}"${target.lotNumber ? ` (ล็อต ${target.lotNumber})` : ""}`
								: "บันทึกอาการไม่พึงประสงค์หลังฉีดวัคซีน"}
						</DialogDescription>
					</DialogHeader>

					{isClosedCase ? (
						<AppAlert
							alertType="info"
							title={`เคส ${encounterNumber} ถูกปิดแล้ว`}
							description="ระบบจะบันทึกอาการผิดปกตินี้ลงในสมุดวัคซีน พร้อมสร้างรายการแก้ไขเพิ่มเติมหลังปิดเคสในแท็บที่ 6 ให้อัตโนมัติ"
						/>
					) : null}

					{submitError ? (
						<AppAlert
							alertType="negative"
							title="ไม่สามารถรายงานอาการได้"
							description={submitError}
						/>
					) : null}

					<form.Field name="severity">
						{(field) => (
							<div className="flex flex-col gap-2">
								<AppFieldLabel>ระดับความรุนแรงของปฏิกิริยา</AppFieldLabel>
								<ToggleGroup
									value={[field.state.value]}
									onValueChange={(nextValues) => {
										const matched = severityOptions.find(
											(option) => option.value === nextValues[0],
										);
										if (matched) {
											field.handleChange(matched.value);
										}
									}}
									variant="outline"
									className="flex-wrap justify-start"
								>
									{severityOptions.map((option) => (
										<AppToggleGroupItem key={option.value} value={option.value}>
											{option.label}
										</AppToggleGroupItem>
									))}
								</ToggleGroup>
							</div>
						)}
					</form.Field>

					<form.AppField name="reactionSummary">
						{(field) => (
							<field.TextareaField
								label="อาการไม่พึงประสงค์ที่พบ"
								required
								rows={3}
								disabled={isPending}
								placeholder="เช่น บวมแดงบริเวณที่ฉีด หน้าบวม อาเจียน หรือซึมหลังฉีด..."
							/>
						)}
					</form.AppField>

					<form.AppField name="notes">
						{(field) => (
							<field.TextareaField
								label="การรักษาเบื้องต้นหรือคำแนะนำครั้งถัดไป (ถ้ามี)"
								rows={2}
								disabled={isPending}
								placeholder="เช่น ให้ยาแก้แพ้และสังเกตอาการอย่างน้อย 30 นาทีในครั้งหน้า"
							/>
						)}
					</form.AppField>

					<form.Field name="addToAllergyList">
						{(field) => (
							<div className="flex items-start justify-between gap-4 rounded-xl bg-muted p-4">
								<div className="flex flex-col gap-1">
									<AppFieldLabel htmlFor={field.name}>
										เพิ่มเข้าประวัติการแพ้วัคซีนโดยอัตโนมัติ
									</AppFieldLabel>
									<AppFieldDescription>
										แสดงคำเตือนสีแดงบนแถบความปลอดภัยทุกเคสเมื่อกลับมาฉีดวัคซีนชนิดนี้อีก
									</AppFieldDescription>
								</div>
								<Switch
									id={field.name}
									checked={field.state.value}
									disabled={isPending}
									onCheckedChange={(checked) => field.handleChange(checked)}
								/>
							</div>
						)}
					</form.Field>

					<DialogFooter className="sm:justify-between">
						<Button
							type="button"
							variant="ghost"
							className={BUTTON_TRANSLUCENT_HOVER}
							disabled={isPending}
							onClick={closeDialog}
						>
							ยกเลิก
						</Button>
						<Button
							type="submit"
							size="sm"
							variant="destructive"
							disabled={isPending}
						>
							{isPending ? (
								<>
									<Loader2
										className="animate-spin"
										data-icon="inline-start"
										aria-hidden="true"
									/>
									<span>กำลังบันทึกรายงาน...</span>
								</>
							) : (
								<span>ยืนยันรายงานอาการไม่พึงประสงค์</span>
							)}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
