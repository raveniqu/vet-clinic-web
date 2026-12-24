import { CheckCircle2, Loader2 } from "lucide-react";
import { useId } from "react";
import { useSurgeryDischargeDialog } from "#/client/features/encounters/hooks/use-surgery-discharge-dialog";
import { AppAlert } from "#/client/shared/components/app-alert";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Checkbox } from "#/client/shared/shadcn/components/ui/checkbox";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/client/shared/shadcn/components/ui/dialog";
import {
	Field,
	FieldContent,
	FieldDescription,
	FieldLabel,
} from "#/client/shared/shadcn/components/ui/field";
import { Item } from "#/client/shared/shadcn/components/ui/item";

export function SurgeryDischargeDialog() {
	const neuteredCheckboxId = useId();
	const followUpCheckboxId = useId();
	const {
		open,
		surgery,
		encounter,
		formId,
		form,
		showNeuteredToggle,
		shouldUpdatePetNeutered,
		setShouldUpdatePetNeutered,
		shouldCreateSutureRemoval,
		setShouldCreateSutureRemoval,
		submitError,
		isPending,
		onOpenChange,
	} = useSurgeryDischargeDialog();

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent
				showCloseButton={!isPending}
				className="flex flex-col gap-4 sm:max-w-lg"
			>
				<form
					id={formId}
					onSubmit={(event) => {
						event.preventDefault();
						event.stopPropagation();
						void form.handleSubmit();
					}}
					className="flex flex-col gap-4"
				>
					<DialogHeader className="gap-2">
						<DialogTitle className="flex items-center gap-2 text-base sm:text-lg">
							<CheckCircle2
								className="size-5 text-emerald-600"
								aria-hidden="true"
							/>
							<span>ยืนยันจำหน่ายกลับบ้าน ({surgery?.surgeryNumber ?? ""})</span>
						</DialogTitle>
						<DialogDescription className="text-sm leading-relaxed">
							สรุปอาการพักฟื้นและคำแนะนำสำหรับเจ้าของ {encounter.petName} —
							ระบบจะออกเอกสารสรุปการรักษาและคำแนะนำกลับบ้านเข้าคลังเอกสารเคสทันที
						</DialogDescription>
					</DialogHeader>

					{submitError ? (
						<AppAlert
							alertType="negative"
							title="ไม่สามารถจำหน่ายกลับบ้านได้"
							description={submitError}
						/>
					) : null}

					<form.AppForm>
						<div className="flex flex-col gap-4">
							<form.AppField name="recoverySummary">
								{(field) => (
									<field.TextareaField
										label="สรุปอาการหลังพักฟื้นก่อนรับกลับบ้าน"
										placeholder="เช่น ตื่นตัวดี ยืนทรงตัวปกติ ไม่มีเลือดซึมจากแผล"
										rows={2}
										disabled={isPending}
									/>
								)}
							</form.AppField>

							<form.AppField name="homeCareInstructions">
								{(field) => (
									<field.TextareaField
										label="คำแนะนำการดูแลแผลและอาการที่บ้าน"
										required
										placeholder="เช่น ใส่ปลอกคอกันเลียตลอดเวลา ห้ามแผลโดนน้ำ ป้อนยาครบตามสั่ง"
										rows={3}
										disabled={isPending}
									/>
								)}
							</form.AppField>

							<Item
								variant="muted"
								className="flex-col items-stretch gap-3 p-3"
							>
								{showNeuteredToggle ? (
									<Field orientation="horizontal">
										<Checkbox
											id={neuteredCheckboxId}
											checked={shouldUpdatePetNeutered}
											disabled={isPending}
											onCheckedChange={(checked) =>
												setShouldUpdatePetNeutered(Boolean(checked))
											}
										/>
										<FieldContent className="gap-1">
											<FieldLabel
												htmlFor={neuteredCheckboxId}
												className="text-sm font-medium"
											>
												อัปเดตสถานะในแฟ้มประวัติสัตว์เลี้ยงเป็น &ldquo;ทำหมันแล้ว&rdquo;
											</FieldLabel>
											<FieldDescription className="text-xs leading-relaxed">
												ปรับสถานะการสืบพันธุ์ของ {encounter.petName} จาก
												&ldquo;ยังไม่ทำหมัน&rdquo; เป็น &ldquo;ทำหมันแล้ว&rdquo;
												อัตโนมัติ
											</FieldDescription>
										</FieldContent>
									</Field>
								) : null}

								<Field orientation="horizontal">
									<Checkbox
										id={followUpCheckboxId}
										checked={shouldCreateSutureRemoval}
										disabled={isPending}
										onCheckedChange={(checked) =>
											setShouldCreateSutureRemoval(Boolean(checked))
										}
									/>
									<FieldContent className="gap-1">
										<FieldLabel
											htmlFor={followUpCheckboxId}
											className="text-sm font-medium"
										>
											สร้างรายการติดตามนัดตัดไหมและตรวจแผลอัตโนมัติ
										</FieldLabel>
										<FieldDescription className="text-xs leading-relaxed">
											ส่งรายการติดตามผลไปยังตารางนัดหมายเพื่อให้เจ้าหน้าที่โทรยืนยันวันนัด
										</FieldDescription>
									</FieldContent>
								</Field>

								{shouldCreateSutureRemoval ? (
									<form.AppField name="sutureRemovalDate">
										{(field) => (
											<field.DateField
												label="วันที่แนะนำนัดตัดไหมและตรวจแผล"
												disabled={isPending}
											/>
										)}
									</form.AppField>
								) : null}
							</Item>
						</div>
					</form.AppForm>

					<DialogFooter className="gap-2 sm:justify-between">
						<Button
							type="button"
							variant="ghost"
							className={BUTTON_TRANSLUCENT_HOVER}
							disabled={isPending}
							onClick={() => onOpenChange(false)}
						>
							ยกเลิก
						</Button>

						<Button type="submit" size="sm" disabled={isPending}>
							{isPending ? (
								<>
									<Loader2
										className="animate-spin"
										data-icon="inline-start"
										aria-hidden="true"
									/>
									<span>กำลังบันทึกจำหน่าย...</span>
								</>
							) : (
								<>
									<CheckCircle2 data-icon="inline-start" aria-hidden="true" />
									<span>ยืนยันจำหน่ายกลับบ้าน</span>
								</>
							)}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
