import { UserX } from "lucide-react";
import { useNoShowDialog } from "#/client/features/appointments/hooks/queue/use-no-show-dialog";
import {
	BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER,
	BUTTON_TRANSLUCENT_HOVER,
	BUTTON_TRANSLUCENT_IDLE,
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

export function NoShowDialog() {
	const {
		open,
		targetAppointment,
		form,
		presets,
		isPending,
		handleOpenChange,
		closeNoShowDialog,
		applyPresetReason,
	} = useNoShowDialog();

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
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
							<UserX className="size-5 text-destructive" aria-hidden="true" />
							<span>บันทึกไม่มาตามนัด (No-Show)</span>
						</DialogTitle>
						<DialogDescription className="text-sm leading-relaxed">
							{targetAppointment
								? `นัดหมาย ${targetAppointment.appointmentNumber} (${targetAppointment.petName} · ${targetAppointment.ownerName})`
								: "บันทึกสาเหตุที่เจ้าของสัตว์ไม่มาตามนัดหมาย"}
						</DialogDescription>
					</DialogHeader>

					<div className="flex flex-col gap-2">
						<p className="text-xs font-medium text-muted-foreground">
							ตัวเลือกบันทึก
						</p>
						<div className="flex flex-wrap gap-2">
							{presets.map((preset) => (
								<Button
									key={preset}
									type="button"
									variant="ghost"
									className={BUTTON_TRANSLUCENT_IDLE}
									size="sm"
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
								label="หมายเหตุการไม่มาตามนัด *"
								rows={3}
								disabled={isPending}
								placeholder="ระบุรายละเอียดการติดต่อหรือสาเหตุ..."
							/>
						)}
					</form.AppField>

					<DialogFooter>
						<Button
							type="button"
							variant="ghost"
							className={BUTTON_TRANSLUCENT_HOVER}
							size="sm"
							disabled={isPending}
							onClick={closeNoShowDialog}
						>
							ยกเลิก
						</Button>
						<form.Subscribe selector={(state) => state.isSubmitting}>
							{(isSubmitting) => (
								<Button
									type="submit"
									variant="destructive"
									size="sm"
									className={BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER}
									disabled={isPending || isSubmitting}
								>
									{isPending || isSubmitting ? "กำลังบันทึก..." : "ยืนยันไม่มาตามนัด"}
								</Button>
							)}
						</form.Subscribe>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
