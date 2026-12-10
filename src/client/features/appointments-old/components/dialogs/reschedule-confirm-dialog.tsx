import { ArrowRight, CalendarClock, ShieldAlert } from "lucide-react";
import { useRescheduleConfirmDialog } from "#/client/features/appointments-old/hooks/use-reschedule-confirm-dialog";
import {
	AppFieldDescription,
	AppFieldLabel,
} from "#/client/shared/components/app-field";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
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
import {
	Select,
	SelectGroup,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";
import { Textarea } from "#/client/shared/shadcn/components/ui/textarea";

export function RescheduleConfirmDialog() {
	const {
		isOpen,
		pendingReschedule,
		closeDialog,
		hasPdpaConsent,
		oldScheduleLabel,
		newScheduleLabel,
		oldVetName,
		newVetName,
		rescheduleNotes,
		setRescheduleNotes,
		resetConfirmationToPending,
		setResetConfirmationToPending,
		sendReminderUpdate,
		setSendReminderUpdate,
		reminderChannel,
		setReminderChannel,
		channelOptions,
		handleConfirm,
	} = useRescheduleConfirmDialog();

	const apt = pendingReschedule?.appointment;

	return (
		<AlertDialog
			open={isOpen}
			onOpenChange={(nextOpen) => {
				if (!nextOpen) closeDialog();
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
							{apt?.appointmentNumber}
						</span>{" "}
						เป็น “เลื่อนนัดแล้ว”
					</AlertDialogDescription>
				</AlertDialogHeader>

				{apt ? (
					<div className="flex flex-col gap-4">
						<Item variant="muted" className="p-4">
							<ItemContent className="gap-2">
								<ItemTitle className="text-sm font-semibold">
									{apt.petName} · {apt.ownerName}
								</ItemTitle>
								<ItemDescription className="flex flex-col gap-2 text-sm leading-relaxed">
									<span className="flex flex-wrap items-center gap-2 tabular-nums">
										<span className="text-muted-foreground line-through">
											{oldScheduleLabel} ({oldVetName})
										</span>
										<ArrowRight
											className="size-3.5 text-primary"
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
							<Alert className="gap-2 has-[>svg]:gap-x-4">
								<ShieldAlert className="size-4" aria-hidden="true" />
								<AlertTitle className="text-sm font-semibold">
									ไม่ยินยอมรับแจ้งเตือนอัตโนมัติ (PDPA)
								</AlertTitle>
								<AlertDescription className="text-sm leading-relaxed">
									ระบบจำกัดเฉพาะการบันทึกเตือนให้โทรแจ้งลูกค้าด้วยตนเองเท่านั้น
								</AlertDescription>
							</Alert>
						) : null}

						<FieldGroup className="gap-4">
							<Field orientation="horizontal" className="gap-2">
								<Checkbox
									id="reschedule-reset-confirm"
									checked={resetConfirmationToPending}
									onCheckedChange={(checked) =>
										setResetConfirmationToPending(checked === true)
									}
								/>
								<AppFieldLabel
									htmlFor="reschedule-reset-confirm"
									className="text-sm font-normal"
								>
									รีเซ็ตสถานะการยืนยันนัดเป็น “รอติดต่อยืนยัน” สำหรับวันนัดใหม่
								</AppFieldLabel>
							</Field>

							<Field orientation="horizontal" className="gap-2">
								<Checkbox
									id="reschedule-send-reminder"
									checked={sendReminderUpdate}
									onCheckedChange={(checked) =>
										setSendReminderUpdate(checked === true)
									}
								/>
								<AppFieldLabel
									htmlFor="reschedule-send-reminder"
									className="text-sm font-normal"
								>
									ส่ง/บันทึกการแจ้งเปลี่ยนวันนัดให้ลูกค้า
								</AppFieldLabel>
							</Field>

							{sendReminderUpdate ? (
								<Field className="gap-2">
									<AppFieldLabel htmlFor="reschedule-reminder-channel">
										ช่องทางแจ้งเปลี่ยนนัดหมาย
									</AppFieldLabel>
									<Select
										items={channelOptions}
										value={reminderChannel}
										onValueChange={(val) => {
											if (val)
												setReminderChannel(val as typeof reminderChannel);
										}}
									>
										<AppSelectTrigger
											id="reschedule-reminder-channel"
											className="w-full"
										>
											<SelectValue />
										</AppSelectTrigger>
										<AppSelectContent>
											<SelectGroup>
												{channelOptions.map((option) => (
													<SelectItem
														key={option.value}
														value={option.value}
														disabled={option.disabled}
													>
														{option.label}
													</SelectItem>
												))}
											</SelectGroup>
										</AppSelectContent>
									</Select>
								</Field>
							) : null}

							<Field className="gap-2">
								<AppFieldLabel htmlFor="reschedule-notes">
									หมายเหตุการเลื่อนนัด
								</AppFieldLabel>
								<Textarea
									id="reschedule-notes"
									rows={2}
									value={rescheduleNotes}
									onChange={(e) => setRescheduleNotes(e.target.value)}
									placeholder="ระบุสาเหตุหรือความต้องการเพิ่มเติมจากเจ้าของ (ถ้ามี)"
								/>
								<AppFieldDescription>
									ระบบยังเก็บประวัตินัดหมายเดิมไว้ครบถ้วนและผูกโยงกับใบนัดใหม่
								</AppFieldDescription>
							</Field>
						</FieldGroup>
					</div>
				) : null}

				<AlertDialogFooter>
					<AlertDialogCancel>ยกเลิก</AlertDialogCancel>
					<Button type="button" onClick={handleConfirm}>
						ยืนยันเลื่อนนัดหมาย
					</Button>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
