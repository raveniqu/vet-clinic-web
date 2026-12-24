import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { useFollowUpActionDialog } from "#/client/features/encounters/hooks/use-follow-up-action-dialog";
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

export function FollowUpActionDialog() {
	const {
		open,
		mode,
		followUp,
		followUpTypeLabel,
		formId,
		form,
		presetNotes,
		selectPresetNote,
		submitError,
		isPending,
		onOpenChange,
	} = useFollowUpActionDialog();

	const isCancelMode = mode === "cancel";

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent
				showCloseButton={!isPending}
				className="flex flex-col gap-4 sm:max-w-lg"
			>
				<form
					id={formId}
					onSubmit={(event) => {
						event.preventDefault();
						event.stopPropagation();
						void form.handleSubmit();
					}}
					className="flex flex-col gap-4"
				>
					<DialogHeader className="gap-2">
						<DialogTitle className="flex items-center gap-2 text-base sm:text-lg">
							{isCancelMode ? (
								<XCircle
									className="size-5 text-destructive"
									aria-hidden="true"
								/>
							) : (
								<CheckCircle2
									className="size-5 text-primary"
									aria-hidden="true"
								/>
							)}
							<span>
								{isCancelMode
									? `ยืนยันยกเลิกการติดตาม (${followUpTypeLabel})`
									: `บันทึกติดตามผลเสร็จสิ้น (${followUpTypeLabel})`}
							</span>
						</DialogTitle>
						<DialogDescription className="text-sm leading-relaxed">
							{isCancelMode
								? `รายการติดตามสำหรับ ${followUp?.petName ?? "สัตว์เลี้ยง"} จะถูกยกเลิกทั้งในแท็บนี้และบนกระดานนัดหมาย`
								: `ปิดงานติดตามผลของ ${followUp?.petName ?? "สัตว์เลี้ยง"} พร้อมบันทึกสรุปผลการติดต่อหรือการตรวจติดตาม`}
						</DialogDescription>
					</DialogHeader>

					{submitError ? (
						<AppAlert
							alertType="negative"
							title={
								isCancelMode
									? "ไม่สามารถยกเลิกรายการติดตามผลได้"
									: "ไม่สามารถบันทึกปิดงานรายการติดตามผลได้"
							}
							description={submitError}
						/>
					) : null}

					<div className="flex flex-wrap gap-2">
						{presetNotes.map((preset) => (
							<Button
								key={preset}
								type="button"
								size="xs"
								variant="outline"
								className={BUTTON_TRANSLUCENT_HOVER}
								disabled={isPending}
								onClick={() => selectPresetNote(preset)}
							>
								{preset}
							</Button>
						))}
					</div>

					<form.AppForm>
						<form.AppField name="note">
							{(field) => (
								<field.TextareaField
									label={
										isCancelMode
											? "เหตุผลในการยกเลิกการติดตามผล"
											: "บันทึกผลการติดตามอาการ (ไม่บังคับ)"
									}
									required={isCancelMode}
									placeholder={
										isCancelMode
											? "ระบุเหตุผลที่ยกเลิกรายการติดตามผลนี้..."
											: "สรุปผลหลังติดต่อเจ้าของหรือผลการตรวจติดตาม..."
									}
									rows={3}
									disabled={isPending}
								/>
							)}
						</form.AppField>
					</form.AppForm>

					<DialogFooter className="gap-2 sm:justify-between">
						<Button
							type="button"
							variant="ghost"
							className={BUTTON_TRANSLUCENT_HOVER}
							disabled={isPending}
							onClick={() => onOpenChange(false)}
						>
							ปิดหน้าต่าง
						</Button>

						<Button
							type="submit"
							size="sm"
							variant={isCancelMode ? "destructive" : "default"}
							disabled={isPending}
						>
							{isPending ? (
								<>
									<Loader2
										className="animate-spin"
										data-icon="inline-start"
										aria-hidden="true"
									/>
									<span>กำลังบันทึก...</span>
								</>
							) : isCancelMode ? (
								<>
									<XCircle data-icon="inline-start" aria-hidden="true" />
									<span>ยืนยันยกเลิกการติดตาม</span>
								</>
							) : (
								<>
									<CheckCircle2 data-icon="inline-start" aria-hidden="true" />
									<span>ยืนยันบันทึกเสร็จสิ้น</span>
								</>
							)}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
