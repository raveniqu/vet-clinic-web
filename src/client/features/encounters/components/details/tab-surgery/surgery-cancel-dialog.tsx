import { Loader2, XCircle } from "lucide-react";
import { useSurgeryCancelDialog } from "#/client/features/encounters/hooks/use-surgery-cancel-dialog";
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

export function SurgeryCancelDialog() {
	const {
		open,
		surgery,
		formId,
		form,
		presetReasons,
		selectPresetReason,
		submitError,
		isPending,
		onOpenChange,
	} = useSurgeryCancelDialog();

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
							<XCircle className="size-5 text-destructive" aria-hidden="true" />
							<span>ยืนยันยกเลิกบันทึกผ่าตัด ({surgery?.surgeryNumber ?? ""})</span>
						</DialogTitle>
						<DialogDescription className="text-sm leading-relaxed">
							การยกเลิกจะลบบรรทัดค่าบริการผ่าตัดที่ผูกกับ{" "}
							{surgery?.procedureName ?? "หัตถการนี้"} ออกจากรายการคิดเงินโดยอัตโนมัติ
						</DialogDescription>
					</DialogHeader>

					{submitError ? (
						<AppAlert
							alertType="negative"
							title="ไม่สามารถยกเลิกบันทึกผ่าตัดได้"
							description={submitError}
						/>
					) : null}

					<div className="flex flex-wrap gap-2">
						{presetReasons.map((reason) => (
							<Button
								key={reason}
								type="button"
								size="xs"
								variant="outline"
								className={BUTTON_TRANSLUCENT_HOVER}
								disabled={isPending}
								onClick={() => selectPresetReason(reason)}
							>
								{reason}
							</Button>
						))}
					</div>

					<form.AppForm>
						<form.AppField name="cancellationReason">
							{(field) => (
								<field.TextareaField
									label="เหตุผลในการยกเลิก"
									required
									placeholder="ระบุเหตุผลที่ยกเลิกการผ่าตัดหรือหัตถการนี้..."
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
								<>
									<XCircle data-icon="inline-start" aria-hidden="true" />
									<span>ยืนยันยกเลิกการผ่าตัด</span>
								</>
							)}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
