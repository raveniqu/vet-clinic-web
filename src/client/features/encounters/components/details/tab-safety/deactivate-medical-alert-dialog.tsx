import { Loader2, ShieldOff } from "lucide-react";
import { useDeactivateMedicalAlertDialog } from "#/client/features/encounters/hooks/use-deactivate-medical-alert-dialog";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER,
	BUTTON_TRANSLUCENT_HOVER,
} from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/client/shared/shadcn/components/ui/dialog";

export function DeactivateMedicalAlertDialog() {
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
	} = useDeactivateMedicalAlertDialog();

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
							<ShieldOff
								className="size-5 text-destructive"
								aria-hidden="true"
							/>
							<span>ปิดใช้งานข้อควรระวังทางการแพทย์</span>
						</DialogTitle>
						<DialogDescription className="text-sm leading-relaxed">
							{target
								? `ปิดการแสดงคำเตือน "${target.title}" บนแถบความปลอดภัย โดยยังคงประวัติและเหตุผลไว้ตรวจสอบย้อนหลัง`
								: "ปิดใช้งานข้อควรระวังทางการแพทย์"}
						</DialogDescription>
					</DialogHeader>

					{submitError ? (
						<AppAlert
							alertType="negative"
							title="ไม่สามารถปิดใช้งานได้"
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

					<form.AppField name="deactivationReason">
						{(field) => (
							<field.TextareaField
								label="เหตุผลการปิดใช้งาน"
								required
								rows={3}
								disabled={isPending}
								placeholder="ระบุเหตุผลทางคลินิกที่ยกเลิกคำเตือนนี้..."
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
						<Button
							type="submit"
							size="sm"
							variant="destructive"
							className={BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER}
							disabled={isPending}
						>
							{isPending ? (
								<>
									<Loader2
										className="animate-spin"
										data-icon="inline-start"
										aria-hidden="true"
									/>
									<span>กำลังปิดใช้งาน...</span>
								</>
							) : (
								<span>ยืนยันปิดใช้งานคำเตือน</span>
							)}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
