import { useCancelQueueDialog } from "#/client/features/queue/hooks/use-queue-dialogs";
import {
	AlertDialog,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "#/client/shared/shadcn/components/ui/alert-dialog";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Field,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "#/client/shared/shadcn/components/ui/field";
import { Textarea } from "#/client/shared/shadcn/components/ui/textarea";

export function CancelQueueDialog() {
	const {
		isOpen,
		title,
		description,
		confirmLabel,
		presets,
		reason,
		setReason,
		errorMessage,
		reasonTextareaRef,
		handleSelectPreset,
		handleOpenChange,
		handleSubmit,
	} = useCancelQueueDialog();

	return (
		<AlertDialog open={isOpen} onOpenChange={handleOpenChange}>
			<AlertDialogContent>
				<form className="contents" noValidate onSubmit={handleSubmit}>
					<AlertDialogHeader>
						<AlertDialogTitle>{title}</AlertDialogTitle>
						<AlertDialogDescription>{description}</AlertDialogDescription>
					</AlertDialogHeader>

					<FieldGroup className="gap-3">
						<div className="flex flex-wrap gap-1.5">
							{presets.map((preset) => (
								<Button
									key={preset}
									type="button"
									size="xs"
									variant="outline"
									className="rounded-full"
									onClick={() => handleSelectPreset(preset)}
								>
									{preset}
								</Button>
							))}
						</div>

						<Field data-invalid={Boolean(errorMessage)}>
							<FieldLabel htmlFor="cancel-queue-reason">เหตุผล *</FieldLabel>
							<Textarea
								id="cancel-queue-reason"
								ref={reasonTextareaRef}
								value={reason}
								aria-invalid={Boolean(errorMessage)}
								aria-describedby={
									errorMessage ? "cancel-queue-reason-error" : undefined
								}
								placeholder="ระบุเหตุผลที่ต้องการบันทึก..."
								onChange={(event) => setReason(event.target.value)}
							/>
							{errorMessage ? (
								<FieldError id="cancel-queue-reason-error">
									{errorMessage}
								</FieldError>
							) : null}
						</Field>
					</FieldGroup>

					<AlertDialogFooter>
						<AlertDialogCancel>ย้อนกลับ</AlertDialogCancel>
						<Button type="submit" variant="destructive">
							{confirmLabel}
						</Button>
					</AlertDialogFooter>
				</form>
			</AlertDialogContent>
		</AlertDialog>
	);
}
