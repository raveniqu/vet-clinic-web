import { Loader2, XCircle } from "lucide-react";
import { useDiagnosticCancelDialog } from "#/client/features/encounters/hooks/use-diagnostic-cancel-dialog";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER,
	BUTTON_TRANSLUCENT_HOVER,
} from "#/client/shared/components/app-link";
import {
	AppToggleGroup,
	AppToggleGroupItem,
} from "#/client/shared/components/app-toggle-group";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/client/shared/shadcn/components/ui/dialog";

export function DiagnosticCancelDialog() {
	const {
		open,
		order,
		form,
		presets,
		cancellationReasonValue,
		isPending,
		submitError,
		applyPresetReason,
		onOpenChange,
		closeDialog,
	} = useDiagnosticCancelDialog();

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
								{order
									? `ยืนยันยกเลิกคำสั่งตรวจ (${order.orderNumber})`
									: "ยืนยันยกเลิกคำสั่งตรวจวินิจฉัย"}
							</span>
						</DialogTitle>
						<DialogDescription className="text-sm leading-relaxed">
							{order
								? `กำลังยกเลิกรายการ "${order.diagnosticName}" เมื่อยกเลิกแล้วรายการนี้จะไม่ถูกนำไปคำนวณค่ารักษา`
								: "กรุณาระบุเหตุผลในการยกเลิกคำสั่งตรวจ"}
						</DialogDescription>
					</DialogHeader>

					{submitError ? (
						<AppAlert
							alertType="negative"
							title="ไม่สามารถยกเลิกคำสั่งตรวจได้"
							description={submitError}
						/>
					) : null}

					<div className="flex flex-col gap-2">
						<p className="text-xs font-medium text-muted-foreground">
							เลือกเหตุผลด่วน
						</p>
						<AppToggleGroup
							allowDeselect
							size="sm"
							value={cancellationReasonValue || null}
							onValueChange={(selected) => {
								if (selected) {
									applyPresetReason(selected);
								}
							}}
							className="flex-wrap"
						>
							{presets.map((preset) => (
								<AppToggleGroupItem
									key={preset}
									value={preset}
									disabled={isPending}
								>
									{preset}
								</AppToggleGroupItem>
							))}
						</AppToggleGroup>
					</div>

					<form.AppForm>
						<form.AppField name="cancellationReason">
							{(field) => (
								<field.TextareaField
									label="เหตุผลในการยกเลิก"
									required
									rows={3}
									disabled={isPending}
									placeholder="ระบุเหตุผลการยกเลิกเพื่อให้ตรวจสอบย้อนหลังได้..."
									className="leading-relaxed"
								/>
							)}
						</form.AppField>
					</form.AppForm>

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
