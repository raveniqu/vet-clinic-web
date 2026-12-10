import { useCancelQueueDialog } from "#/client/features/appointments-old/hooks/use-queue-dialogs";
import {
	AppFieldError,
	AppFieldLabel,
} from "#/client/shared/components/app-field";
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
import { Field, FieldGroup } from "#/client/shared/shadcn/components/ui/field";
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
					<AlertDialogHeader className="gap-2">
						<AlertDialogTitle className="leading-snug">
							{title}
						</AlertDialogTitle>
						<AlertDialogDescription className="text-sm leading-relaxed">
							{description}
						</AlertDialogDescription>
					</AlertDialogHeader>

					<FieldGroup className="gap-4">
						<div className="flex flex-wrap gap-2">
							{presets.map((preset) => (
								<Button
									key={preset}
									type="button"
									size="sm"
									variant="outline"
									className="rounded-full"
									onClick={() => handleSelectPreset(preset)}
								>
									{preset}
								</Button>
							))}
						</div>

						<Field data-invalid={Boolean(errorMessage)} className="gap-2">
							<AppFieldLabel htmlFor="cancel-queue-reason" className="text-sm">
								<span>เหตุผล</span>
								<span className="font-bold text-destructive">*</span>
							</AppFieldLabel>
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
								<AppFieldError id="cancel-queue-reason-error">
									{errorMessage}
								</AppFieldError>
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
