import { Loader2, XCircle } from "lucide-react";
import { useCancelEncounterDialog } from "#/client/features/encounters/hooks/use-cancel-encounter-dialog";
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

export function CancelEncounterDialog() {
	const {
		open,
		cancelTarget,
		form,
		presets,
		cancellationReasonValue,
		isPending,
		onOpenChange,
		applyPresetReason,
		closeCancelEncounter,
	} = useCancelEncounterDialog();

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
							<XCircle className="size-5 text-destructive" aria-hidden="true" />
							<span>
								ยืนยันยกเลิกเคสตรวจรักษา ({cancelTarget?.encounterNumber ?? "—"})
							</span>
						</DialogTitle>
						<DialogDescription className="text-sm leading-relaxed">
							{cancelTarget
								? `กำลังยกเลิกเคสของ "${cancelTarget.petName}" (เจ้าของ: ${cancelTarget.ownerName}) หากเคสนี้ผูกกับคิวรอตรวจ ระบบจะยกเลิกคิวและอัปเดตสถานะที่เชื่อมอยู่ให้ตรงกันอัตโนมัติ`
								: "กรุณาระบุเหตุผลในการยกเลิกเคสตรวจรักษา"}
						</DialogDescription>
					</DialogHeader>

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
									variant={
										cancellationReasonValue === preset ? "secondary" : "outline"
									}
									disabled={isPending}
									onClick={() => applyPresetReason(preset)}
								>
									{preset}
								</Button>
							))}
						</div>
					</div>

					<form.AppField name="cancellationReason">
						{(field) => (
							<field.TextareaField
								label="เหตุผลในการยกเลิกเคส"
								required
								rows={3}
								disabled={isPending}
								placeholder="ระบุสาเหตุที่ยกเลิกเคสตรวจรักษานี้..."
							/>
						)}
					</form.AppField>

					<DialogFooter className="sm:justify-between">
						<Button
							type="button"
							variant="ghost"
							className={BUTTON_TRANSLUCENT_HOVER}
							onClick={closeCancelEncounter}
							disabled={isPending}
						>
							ย้อนกลับ
						</Button>
						<form.Subscribe selector={(state) => state.isSubmitting}>
							{(formIsSubmitting) => (
								<Button
									type="submit"
									variant="destructive"
									className={BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER}
									disabled={isPending || formIsSubmitting}
								>
									{isPending || formIsSubmitting ? (
										<>
											<Loader2
												className="size-4 animate-spin"
												aria-hidden="true"
											/>
											<span>กำลังยกเลิกเคส...</span>
										</>
									) : (
										<span>ยืนยันยกเลิกเคส</span>
									)}
								</Button>
							)}
						</form.Subscribe>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
