import { ArrowRight, CalendarClock } from "lucide-react";
import { useAppointmentRescheduleDialog } from "#/client/features/appointments/hooks/appointment/use-appointment-reschedule-dialog";
import { AppAlert } from "#/client/shared/components/app-alert";
import { AppFieldLabel } from "#/client/shared/components/app-field";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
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
import { Checkbox } from "#/client/shared/shadcn/components/ui/checkbox";
import { Field, FieldGroup } from "#/client/shared/shadcn/components/ui/field";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";

export function AppointmentRescheduleConfirmDialog() {
	const {
		formId,
		form,
		isOpen,
		pendingReschedule,
		isRescheduling,
		closeDialog,
		hasPdpaConsent,
		oldScheduleLabel,
		newScheduleLabel,
		oldVetName,
		newVetName,
		sendReminderUpdate,
		channelOptions,
		handleSubmit,
	} = useAppointmentRescheduleDialog();

	return (
		<AlertDialog
			open={isOpen}
			onOpenChange={(nextOpen) => {
				if (!nextOpen && !isRescheduling) closeDialog();
			}}
		>
			<AlertDialogContent className="sm:max-w-lg">
				<AlertDialogHeader>
					<AlertDialogTitle className="flex items-center gap-2">
						<CalendarClock className="size-4 text-primary" aria-hidden="true" />
						<span>ยืนยันการเลื่อนนัดหมาย</span>
					</AlertDialogTitle>
					<AlertDialogDescription className="text-sm leading-relaxed">
						ระบบจะสร้างเลขที่นัดหมายใหม่และเปลี่ยนสถานะใบนัดเดิม{" "}
						<span className="font-mono font-medium text-foreground">
							{pendingReschedule?.appointmentNumber}
						</span>{" "}
						เป็น “เลื่อนนัดแล้ว”
					</AlertDialogDescription>
				</AlertDialogHeader>

				{pendingReschedule ? (
					<form.AppForm>
						<form
							id={formId}
							className="flex flex-col gap-4"
							onSubmit={(event) => {
								event.preventDefault();
								event.stopPropagation();
								handleSubmit();
							}}
						>
							<Item variant="muted" className="p-4">
								<ItemContent className="gap-2">
									<ItemTitle className="text-sm font-semibold">
										{pendingReschedule.petName} · {pendingReschedule.ownerName}
									</ItemTitle>
									<ItemDescription className="flex flex-col gap-2 text-sm leading-relaxed">
										<span className="flex flex-wrap items-center gap-2 tabular-nums">
											<span className="text-muted-foreground line-through">
												{oldScheduleLabel} ({oldVetName})
											</span>
											<ArrowRight
												className="size-4 shrink-0 text-primary"
												aria-hidden="true"
											/>
											<span className="font-semibold text-foreground">
												{newScheduleLabel} ({newVetName})
											</span>
										</span>
									</ItemDescription>
								</ItemContent>
							</Item>

							{!hasPdpaConsent ? (
								<AppAlert
									alertType="warning"
									title="ไม่ยินยอมรับแจ้งเตือนอัตโนมัติ (PDPA)"
									description="ระบบจำกัดเฉพาะการบันทึกเตือนให้โทรแจ้งลูกค้าด้วยตนเองเท่านั้น"
								/>
							) : null}

							<FieldGroup className="gap-4">
								<form.Field name="resetConfirmationToPending">
									{(field) => (
										<Field orientation="horizontal" className="gap-2">
											<Checkbox
												id="reschedule-reset-confirm"
												checked={Boolean(field.state.value)}
												onCheckedChange={(checked) =>
													field.handleChange(checked === true)
												}
											/>
											<AppFieldLabel
												htmlFor="reschedule-reset-confirm"
												className="text-sm font-normal"
											>
												รีเซ็ตสถานะการยืนยันนัดเป็น “รอติดต่อยืนยัน” สำหรับวันนัดใหม่
											</AppFieldLabel>
										</Field>
									)}
								</form.Field>

								<form.Field name="sendReminderUpdate">
									{(field) => (
										<Field orientation="horizontal" className="gap-2">
											<Checkbox
												id="reschedule-send-reminder"
												checked={Boolean(field.state.value)}
												onCheckedChange={(checked) =>
													field.handleChange(checked === true)
												}
											/>
											<AppFieldLabel
												htmlFor="reschedule-send-reminder"
												className="text-sm font-normal"
											>
												ส่ง/บันทึกการแจ้งเปลี่ยนวันนัดให้ลูกค้า
											</AppFieldLabel>
										</Field>
									)}
								</form.Field>

								{sendReminderUpdate ? (
									<form.AppField name="reminderChannel">
										{(field) => (
											<field.SelectField
												label="ช่องทางแจ้งเปลี่ยนนัดหมาย"
												options={channelOptions}
											/>
										)}
									</form.AppField>
								) : null}

								<form.AppField name="rescheduleNotes">
									{(field) => (
										<field.TextareaField
											label="หมายเหตุการเลื่อนนัด"
											rows={2}
											placeholder="ระบุสาเหตุหรือความต้องการเพิ่มเติมจากเจ้าของ (ถ้ามี)"
											description="ระบบยังเก็บประวัตินัดหมายเดิมไว้ครบถ้วนและผูกโยงกับใบนัดใหม่"
										/>
									)}
								</form.AppField>
							</FieldGroup>
						</form>
					</form.AppForm>
				) : null}

				<AlertDialogFooter>
					<AlertDialogCancel
						disabled={isRescheduling}
						variant="ghost"
						className={BUTTON_TRANSLUCENT_HOVER}
					>
						ยกเลิก
					</AlertDialogCancel>
					<Button type="submit" form={formId} disabled={isRescheduling}>
						{isRescheduling ? "กำลังบันทึก..." : "ยืนยันเลื่อนนัดหมาย"}
					</Button>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
