import { Loader2, XCircle } from "lucide-react";
import { useCancelPrescriptionDialog } from "#/client/features/encounters/hooks/use-cancel-prescription-dialog";
import { AppAlert } from "#/client/shared/components/app-alert";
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

export function CancelPrescriptionDialog() {
	const {
		open,
		cancelTarget,
		form,
		presets,
		cancellationReasonValue,
		isPending,
		submitError,
		applyPresetReason,
		onOpenChange,
		closeDialog,
	} = useCancelPrescriptionDialog();

	const isWholePrescription = cancelTarget?.kind === "PRESCRIPTION";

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
							<XCircle className="size-5 text-destructive" aria-hidden="true" />
							<span>
								{isWholePrescription
									? `ยืนยันยกเลิกใบสั่งยา (${cancelTarget.prescription.prescriptionNumber})`
									: "ยืนยันยกเลิกรายการยาในใบสั่งยา"}
							</span>
						</DialogTitle>
						<DialogDescription className="text-sm leading-relaxed">
							{cancelTarget
								? isWholePrescription
									? "ระบบจะปรับสถานะใบสั่งยาและรายการยาที่รอจัดจ่ายทั้งหมดเป็นยกเลิก เพื่อไม่ให้แสดงในคิวห้องจ่ายยา"
									: `กำลังยกเลิกรายการ "${cancelTarget.item.productNameSnapshot}" จากใบสั่งยา ${cancelTarget.prescription.prescriptionNumber}`
								: "กรุณาระบุเหตุผลในการยกเลิก"}
						</DialogDescription>
					</DialogHeader>

					{submitError ? (
						<AppAlert
							alertType="negative"
							title="ไม่สามารถยกเลิกรายการได้"
							description={submitError}
						/>
					) : null}

					<div className="flex flex-col gap-2">
						<p className="text-xs font-medium text-muted-foreground">
							เลือกเหตุผลด่วน
						</p>
						<ToggleGroup
							value={cancellationReasonValue ? [cancellationReasonValue] : []}
							onValueChange={(nextValues) => {
								const selected = nextValues[0];
								if (selected) {
									applyPresetReason(selected);
								}
							}}
							variant="outline"
							className="flex-wrap justify-start"
						>
							{presets.map((preset) => (
								<AppToggleGroupItem
									key={preset}
									value={preset}
									disabled={isPending}
									size="sm"
								>
									{preset}
								</AppToggleGroupItem>
							))}
						</ToggleGroup>
					</div>

					<form.AppField name="cancellationReason">
						{(field) => (
							<field.TextareaField
								label="เหตุผลในการยกเลิก"
								required
								rows={3}
								disabled={isPending}
								placeholder="ระบุเหตุผลการยกเลิกเพื่อให้ห้องยาตรวจสอบย้อนหลังได้..."
							/>
						)}
					</form.AppField>

					<DialogFooter className="gap-2 sm:justify-between">
						<Button
							type="button"
							variant="ghost"
							className={BUTTON_TRANSLUCENT_HOVER}
							onClick={closeDialog}
							disabled={isPending}
						>
							ย้อนกลับ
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
									<span>กำลังยกเลิก...</span>
								</>
							) : (
								<span>ยืนยันการยกเลิก</span>
							)}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
