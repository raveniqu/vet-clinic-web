import { Loader2, SkipForward } from "lucide-react";
import { useSkipVaccinePlanDialog } from "#/client/features/encounters/hooks/use-skip-vaccine-plan-dialog";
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

export function SkipVaccinePlanDialog() {
	const {
		open,
		target,
		form,
		presets,
		reasonValue,
		isPending,
		submitError,
		clearSubmitError,
		applyPresetReason,
		onOpenChange,
		closeDialog,
	} = useSkipVaccinePlanDialog();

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
							<SkipForward className="size-5 text-primary" aria-hidden="true" />
							<span>ยืนยันข้ามรอบแผนวัคซีน / การป้องกันโรค</span>
						</DialogTitle>
						<DialogDescription className="text-sm leading-relaxed">
							{target
								? `แผนรายการ "${target.itemName}" จะถูกย้ายไปยังรายการที่ข้ามรอบทั้งในสมุดวัคซีนและกระดานติดตามนัดหมาย`
								: "ข้ามรอบแผนวัคซีนรายการนี้"}
						</DialogDescription>
					</DialogHeader>

					{submitError ? (
						<AppAlert
							alertType="negative"
							title="ไม่สามารถข้ามรอบได้"
							description={submitError}
						/>
					) : null}

					<div className="flex flex-col gap-2">
						<p className="text-xs font-medium text-muted-foreground">
							เลือกเหตุผลด่วน (คลิกเพื่อเติมข้อความ)
						</p>
						<div className="flex flex-wrap gap-2">
							{presets.map((preset) => (
								<Button
									key={preset}
									type="button"
									size="xs"
									variant={reasonValue === preset ? "secondary" : "outline"}
									disabled={isPending}
									onClick={() => applyPresetReason(preset)}
								>
									{preset}
								</Button>
							))}
						</div>
					</div>

					<form.AppField name="reason">
						{(field) => (
							<field.TextareaField
								label="เหตุผลการข้ามรอบแผน"
								required
								rows={3}
								disabled={isPending}
								placeholder="ระบุเหตุผลที่ยังไม่ฉีดหรือให้ยาตามแผนรอบนี้..."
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
							ย้อนกลับ
						</Button>
						<Button type="submit" size="sm" disabled={isPending}>
							{isPending ? (
								<>
									<Loader2
										className="animate-spin"
										data-icon="inline-start"
										aria-hidden="true"
									/>
									<span>กำลังบันทึก...</span>
								</>
							) : (
								<span>ยืนยันข้ามรอบนี้</span>
							)}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
