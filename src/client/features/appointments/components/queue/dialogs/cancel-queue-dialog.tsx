import { Ban } from "lucide-react";
import { useCancelQueueDialog } from "#/client/features/appointments/hooks/queue/use-cancel-queue-dialog";
import { BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/client/shared/shadcn/components/ui/dialog";

export function CancelQueueDialog() {
	const {
		open,
		targetEntry,
		form,
		presets,
		isPending,
		handleOpenChange,
		closeCancelQueueDialog,
		applyPresetReason,
	} = useCancelQueueDialog();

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
							<Ban className="size-5 text-destructive" aria-hidden="true" />
							<span>ยืนยันการยกเลิกคิวตรวจ</span>
						</DialogTitle>
						<DialogDescription className="text-sm leading-relaxed">
							{targetEntry
								? `คิว ${targetEntry.queueNumber} (${targetEntry.petName}) จะถูกย้ายไปยังสถานะยกเลิกคิว สามารถกู้คืนได้ในภายหลัง`
								: "ระบุเหตุผลการยกเลิกคิวประจำวัน"}
						</DialogDescription>
					</DialogHeader>

					<div className="flex flex-col gap-2">
						<p className="text-xs font-medium text-muted-foreground">
							เหตุผลที่พบบ่อย
						</p>
						<div className="flex flex-wrap gap-2">
							{presets.map((preset) => (
								<Button
									key={preset}
									type="button"
									variant="outline"
									size="xs"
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
								label="สาเหตุการยกเลิกคิว *"
								rows={3}
								disabled={isPending}
								placeholder="ระบุเหตุผลที่ยกเลิกคิว..."
							/>
						)}
					</form.AppField>

					<DialogFooter>
						<Button
							type="button"
							variant="outline"
							size="sm"
							disabled={isPending}
							onClick={closeCancelQueueDialog}
						>
							ปิดหน้าต่าง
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
									{isPending || isSubmitting ? "กำลังยกเลิกคิว..." : "ยืนยันยกเลิกคิว"}
								</Button>
							)}
						</form.Subscribe>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
