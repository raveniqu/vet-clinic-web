import { CheckCircle2, Loader2 } from "lucide-react";
import { useAllergyStatusDialog } from "#/client/features/encounters/hooks/use-allergy-status-dialog";
import type { AllergyStatusDialogFormValues } from "#/client/features/encounters/models/encounters-safety-forms.model";
import { AppAlert } from "#/client/shared/components/app-alert";
import { AppFieldLabel } from "#/client/shared/components/app-field";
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
import { ToggleGroup } from "#/client/shared/shadcn/components/ui/toggle-group";

const STATUS_OPTIONS: readonly {
	readonly value: AllergyStatusDialogFormValues["nextStatus"];
	readonly label: string;
}[] = [
	{ value: "CONFIRMED", label: "ยืนยันว่าแพ้จริง" },
	{ value: "REFUTED", label: "ตรวจแล้วไม่พบการแพ้" },
	{ value: "RESOLVED", label: "ยุติภาวะแพ้แล้ว" },
];

export function AllergyStatusDialog() {
	const {
		open,
		target,
		form,
		nextStatusValue,
		requiresReason,
		isPending,
		submitError,
		clearSubmitError,
		onOpenChange,
		closeDialog,
	} = useAllergyStatusDialog();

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
					<DialogHeader>
						<DialogTitle className="flex items-center gap-2 text-base sm:text-lg">
							<CheckCircle2
								className="size-5 text-primary"
								aria-hidden="true"
							/>
							<span>อัปเดตสถานะประวัติการแพ้</span>
						</DialogTitle>
						<DialogDescription className="text-sm leading-relaxed">
							{target
								? `รายการ: "${target.allergy.allergenName}" — ปรับสถานะโดยเก็บร่องรอยเดิมไว้ครบถ้วน`
								: "ปรับสถานะรายการประวัติการแพ้"}
						</DialogDescription>
					</DialogHeader>

					{submitError ? (
						<AppAlert
							alertType="negative"
							title="ไม่สามารถบันทึกได้"
							description={submitError}
						/>
					) : null}

					<div className="flex flex-col gap-2">
						<AppFieldLabel>สถานะใหม่หลังการประเมิน</AppFieldLabel>
						<ToggleGroup
							value={[nextStatusValue]}
							onValueChange={(nextValues) => {
								clearSubmitError();
								const matched = STATUS_OPTIONS.find(
									(item) => item.value === nextValues[0],
								);
								if (matched) {
									form.setFieldValue("nextStatus", matched.value);
								}
							}}
							variant="outline"
							className="flex-wrap justify-start"
						>
							{STATUS_OPTIONS.map((option) => (
								<AppToggleGroupItem key={option.value} value={option.value}>
									{option.label}
								</AppToggleGroupItem>
							))}
						</ToggleGroup>
					</div>

					<form.AppField name="reason">
						{(field) => (
							<field.TextareaField
								label={
									requiresReason
										? "เหตุผลประกอบการยุติหรือหักล้าง"
										: "หมายเหตุเพิ่มเติม (ถ้ามี)"
								}
								required={requiresReason}
								rows={3}
								disabled={isPending}
								placeholder={
									requiresReason
										? "ระบุเหตุผล เช่น ทดสอบให้ยาแล้วไม่พบอาการแพ้ หรืออาการหายขาดแล้ว"
										: "บันทึกความเห็นของสัตวแพทย์เพิ่มเติม (ไม่บังคับ)"
								}
							/>
						)}
					</form.AppField>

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
						<Button type="submit" size="sm" disabled={isPending}>
							{isPending ? (
								<>
									<Loader2
										className="animate-spin"
										data-icon="inline-start"
										aria-hidden="true"
									/>
									<span>กำลังบันทึกสถานะ...</span>
								</>
							) : (
								<span>บันทึกสถานะใหม่</span>
							)}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
