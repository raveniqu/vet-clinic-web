import { Loader2, RefreshCw } from "lucide-react";
import { useConditionStatusDialog } from "#/client/features/encounters/hooks/use-condition-status-dialog";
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

export function ConditionStatusDialog() {
	const {
		open,
		target,
		form,
		statusOptions,
		requiresReason,
		isPending,
		submitError,
		clearSubmitError,
		onOpenChange,
		closeDialog,
	} = useConditionStatusDialog();

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent
				showCloseButton={!isPending}
				className="flex flex-col gap-4 sm:max-w-lg"
			>
				<form
					className="flex flex-col gap-4"
					onChange={() => clearSubmitError()}
					onSubmit={(event) => {
						event.preventDefault();
						event.stopPropagation();
						void form.handleSubmit();
					}}
				>
					<DialogHeader>
						<DialogTitle className="flex items-center gap-2 text-base sm:text-lg">
							<RefreshCw className="size-5 text-primary" aria-hidden="true" />
							<span>อัปเดตสถานะโรคประจำตัว</span>
						</DialogTitle>
						<DialogDescription className="text-sm leading-relaxed">
							{target
								? `รายการ: "${target.condition.conditionName}" — อัปเดตสถานะการรักษาและแนวทางการดูแลล่าสุด`
								: "อัปเดตสถานะโรคประจำตัวและโรคเรื้อรัง"}
						</DialogDescription>
					</DialogHeader>

					{submitError ? (
						<AppAlert
							alertType="negative"
							title="ไม่สามารถบันทึกได้"
							description={submitError}
						/>
					) : null}

					<form.AppField name="conditionStatus">
						{(field) => (
							<field.SelectField
								label="สถานะการติดตามล่าสุด"
								options={statusOptions}
								disabled={isPending}
							/>
						)}
					</form.AppField>

					<form.AppField name="managementNotes">
						{(field) => (
							<field.TextareaField
								label="แนวทางการดูแลและข้อควรระวัง"
								required
								rows={3}
								disabled={isPending}
								placeholder="ปรับปรุงคำแนะนำด้านอาหาร ยาประจำ หรือข้อจำกัดในการรักษา..."
							/>
						)}
					</form.AppField>

					{requiresReason ? (
						<form.AppField name="resolvedReason">
							{(field) => (
								<field.TextareaField
									label="เหตุผลที่ระบุว่าหายขาดหรือสิ้นสุดการติดตาม"
									required
									rows={2}
									disabled={isPending}
									placeholder="ระบุผลตรวจหรือเหตุผลที่ยุติการติดตามโรคนี้..."
								/>
							)}
						</form.AppField>
					) : null}

					<DialogFooter className="sm:justify-between">
						<Button
							type="button"
							variant="ghost"
							className={BUTTON_TRANSLUCENT_HOVER}
							disabled={isPending}
							onClick={closeDialog}
						>
							ยกเลิก
						</Button>
						<Button type="submit" size="sm" disabled={isPending}>
							{isPending ? (
								<>
									<Loader2
										className="animate-spin"
										data-icon="inline-start"
										aria-hidden="true"
									/>
									<span>กำลังอัปเดต...</span>
								</>
							) : (
								<span>บันทึกสถานะ</span>
							)}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
