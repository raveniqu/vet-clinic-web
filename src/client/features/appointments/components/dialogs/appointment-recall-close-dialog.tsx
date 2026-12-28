import { XCircle } from "lucide-react";
import { useAppointmentRecallCloseDialog } from "#/client/features/appointments/hooks/appointment/use-appointment-recall-close-dialog";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/client/shared/shadcn/components/ui/dialog";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";

export function AppointmentRecallCloseDialog() {
	const {
		isOpen,
		closeTarget,
		form,
		presets,
		isSubmitting,
		dialogTitle,
		dialogDescription,
		reasonFieldLabel,
		submitLabel,
		handleDialogOpenChange,
		handleApplyPreset,
		closeDialog,
	} = useAppointmentRecallCloseDialog();

	return (
		<Dialog open={isOpen} onOpenChange={handleDialogOpenChange}>
			<DialogContent className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						<XCircle className="size-4 text-destructive" aria-hidden="true" />
						<span>{dialogTitle}</span>
					</DialogTitle>
					<DialogDescription className="leading-relaxed">
						{dialogDescription}
					</DialogDescription>
				</DialogHeader>

				{closeTarget ? (
					<div className="flex flex-col gap-4">
						<Item variant="muted" size="sm" className="gap-3 px-4 py-3">
							<ItemContent className="gap-1">
								<ItemTitle className="text-sm font-medium">
									{closeTarget.petName} — เจ้าของ: {closeTarget.ownerName}
								</ItemTitle>
								<ItemDescription className="text-xs leading-relaxed">
									{closeTarget.itemSummary}
								</ItemDescription>
							</ItemContent>
						</Item>

						<div className="flex flex-col gap-2">
							<p className="text-xs font-medium text-muted-foreground">
								เหตุผลที่ใช้บ่อย (กดเพื่อเลือกใช้)
							</p>
							<div className="flex flex-wrap gap-2">
								{presets.map((preset) => (
									<Button
										key={preset}
										type="button"
										variant="outline"
										size="xs"
										disabled={isSubmitting}
										onClick={() => handleApplyPreset(preset)}
									>
										{preset}
									</Button>
								))}
							</div>
						</div>

						<form
							onSubmit={(event) => {
								event.preventDefault();
								event.stopPropagation();
								void form.handleSubmit();
							}}
							className="flex flex-col gap-4"
						>
							<form.AppField name="reason">
								{(field) => (
									<field.TextareaField
										label={reasonFieldLabel}
										required
										rows={3}
										disabled={isSubmitting}
										placeholder="ระบุเหตุผลในการปิดเคสหรือข้ามรอบ..."
									/>
								)}
							</form.AppField>

							<DialogFooter className="gap-2">
								<Button
									type="button"
									variant="outline"
									size="sm"
									disabled={isSubmitting}
									onClick={closeDialog}
								>
									กลับ
								</Button>
								<form.AppForm>
									<form.SubmitButton size="sm" loadingLabel="กำลังบันทึก...">
										{submitLabel}
									</form.SubmitButton>
								</form.AppForm>
							</DialogFooter>
						</form>
					</div>
				) : null}
			</DialogContent>
		</Dialog>
	);
}
