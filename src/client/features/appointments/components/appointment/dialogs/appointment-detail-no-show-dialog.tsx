import { cn } from "cn";
import { Loader2, Sparkles, UserX } from "lucide-react";
import { useAppointmentDetailNoShowDialog } from "#/client/features/appointments/hooks/appointment/use-appointment-detail-no-show-dialog";
import { AppAlert } from "#/client/shared/components/app-alert";
import { BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER } from "#/client/shared/components/app-link";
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
import { FieldGroup } from "#/client/shared/shadcn/components/ui/field";

export function AppointmentDetailNoShowDialog() {
	const {
		isOpen,
		formId,
		form,
		appointment,
		hasLinkedRecall,
		presets,
		isPending,
		applyPresetNote,
		handleOpenChange,
	} = useAppointmentDetailNoShowDialog();

	return (
		<AlertDialog open={isOpen} onOpenChange={handleOpenChange}>
			<AlertDialogContent className="sm:max-w-lg">
				<AlertDialogHeader>
					<AlertDialogTitle className="flex items-center gap-2 text-destructive">
						<UserX className="size-4" aria-hidden="true" />
						<span>บันทึกไม่มาตามนัด</span>
					</AlertDialogTitle>
					<AlertDialogDescription className="text-sm leading-relaxed">
						ยืนยันว่า{" "}
						<span className="font-medium text-foreground">
							{appointment?.petName}
						</span>{" "}
						({appointment?.appointmentNumber}) ไม่มาตามนัดหมายที่กำหนดไว้
					</AlertDialogDescription>
				</AlertDialogHeader>

				{appointment ? (
					<form.AppForm>
						<form
							id={formId}
							className="flex flex-col gap-4"
							onSubmit={(event) => {
								event.preventDefault();
								event.stopPropagation();
								void form.handleSubmit();
							}}
						>
							{hasLinkedRecall ? (
								<AppAlert
									alertType="info"
									title="นัดหมายนี้เชื่อมกับรายการติดตาม/แผนวัคซีน"
									description="รายการนัดติดตามเดิมจะยังคงอยู่ในคิวงานติดตาม เพื่อให้พนักงานโทรนัดหมายรอบใหม่ให้ลูกค้าภายหลังได้โดยไม่สูญหาย"
								/>
							) : null}

							<FieldGroup className="gap-4">
								<div className="flex flex-col gap-2">
									<span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
										<Sparkles
											className="size-3 text-primary"
											aria-hidden="true"
										/>
										<span>สาเหตุที่ใช้บ่อย</span>
									</span>
									<div className="flex flex-wrap gap-2">
										{presets.map((preset) => (
											<Button
												key={preset}
												type="button"
												variant="outline"
												size="xs"
												disabled={isPending}
												onClick={() => applyPresetNote(preset)}
											>
												{preset}
											</Button>
										))}
									</div>
								</div>

								<form.AppField name="noShowNotes">
									{(field) => (
										<field.TextareaField
											label="หมายเหตุการไม่มาตามนัด (ไม่บังคับ)"
											rows={3}
											disabled={isPending}
											placeholder="เช่น โทรติดตามแล้วไม่รับสาย เลยเวลานัด 30 นาที..."
										/>
									)}
								</form.AppField>
							</FieldGroup>
						</form>
					</form.AppForm>
				) : null}

				<AlertDialogFooter>
					<AlertDialogCancel disabled={isPending} className="bg-transparent">
						ยกเลิก
					</AlertDialogCancel>
					<Button
						type="submit"
						form={formId}
						variant="destructive"
						size="sm"
						disabled={isPending}
						className={cn("gap-2", BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER)}
					>
						{isPending ? (
							<>
								<Loader2 className="size-4 animate-spin" aria-hidden="true" />
								<span>กำลังบันทึก...</span>
							</>
						) : (
							<span>ยืนยันบันทึก No Show</span>
						)}
					</Button>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
