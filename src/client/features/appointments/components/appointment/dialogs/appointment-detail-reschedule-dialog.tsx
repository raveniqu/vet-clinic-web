import {
	ArrowRight,
	CalendarClock,
	CalendarIcon,
	Loader2,
	Sparkles,
} from "lucide-react";
import { useAppointmentDetailRescheduleDialog } from "#/client/features/appointments/hooks/appointment/use-appointment-detail-reschedule-dialog";
import { AppAlert } from "#/client/shared/components/app-alert";
import { AppCalendar } from "#/client/shared/components/app-calendar";
import { AppFieldLabel } from "#/client/shared/components/app-field";
import { BUTTON_TRANSLUCENT_IDLE } from "#/client/shared/components/app-link";
import {
	AppPopoverContent,
	AppPopoverTrigger,
} from "#/client/shared/components/app-popover";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Checkbox } from "#/client/shared/shadcn/components/ui/checkbox";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/client/shared/shadcn/components/ui/dialog";
import { Field, FieldGroup } from "#/client/shared/shadcn/components/ui/field";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import { Popover } from "#/client/shared/shadcn/components/ui/popover";

export function AppointmentDetailRescheduleDialog() {
	const {
		isOpen,
		formId,
		form,
		appointment,
		currentSlotSummary,
		isDatePopoverOpen,
		setIsDatePopoverOpen,
		selectedDateObject,
		selectedDateLabel,
		timeSlotOptions,
		durationOptions,
		vetOptions,
		slotEvaluation,
		suggestedSlots,
		hasPdpaConsent,
		sendReminderUpdate,
		channelOptions,
		isPending,
		handleSelectCalendarDate,
		applySuggestedStartMinute,
		closeDialog,
		handleOpenChange,
	} = useAppointmentDetailRescheduleDialog();

	return (
		<Dialog open={isOpen} onOpenChange={handleOpenChange}>
			<DialogContent className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						<CalendarClock className="size-4 text-primary" aria-hidden="true" />
						<span>เลื่อนนัดหมาย (วัน-เวลา / สัตวแพทย์)</span>
					</DialogTitle>
					<DialogDescription className="text-sm leading-relaxed">
						ระบบจะออกเลขที่นัดหมายใหม่จาก{" "}
						<span className="font-mono font-medium text-foreground">
							{appointment?.appointmentNumber}
						</span>{" "}
						และเปลี่ยนสถานะใบนัดเดิมเป็น “เลื่อนนัดแล้ว”
					</DialogDescription>
				</DialogHeader>

				{appointment ? (
					<form.AppForm>
						<form
							id={formId}
							className="flex max-h-[68vh] flex-col gap-4 overflow-y-auto p-1"
							onSubmit={(event) => {
								event.preventDefault();
								event.stopPropagation();
								void form.handleSubmit();
							}}
						>
							<Item
								variant="default"
								className="border-0 bg-info/10 p-4 ring ring-info/50"
							>
								<ItemContent className="gap-1">
									<ItemTitle className="text-sm font-semibold">
										{appointment.petName} · {appointment.ownerName}
									</ItemTitle>
									<ItemDescription className="flex items-center gap-2 text-xs leading-relaxed tabular-nums">
										<span className="text-muted-foreground">กำหนดการเดิม:</span>
										<ArrowRight
											className="size-3 shrink-0"
											aria-hidden="true"
										/>
										<span className="font-medium text-foreground">
											{currentSlotSummary}
										</span>
									</ItemDescription>
								</ItemContent>
							</Item>

							<FieldGroup className="gap-4">
								<Field className="gap-2">
									<AppFieldLabel htmlFor="detail-reschedule-date">
										วันที่นัดหมายใหม่
										<span className="text-destructive">*</span>
									</AppFieldLabel>
									<Popover
										open={isDatePopoverOpen}
										onOpenChange={setIsDatePopoverOpen}
									>
										<AppPopoverTrigger
											render={
												<Button
													id="detail-reschedule-date"
													type="button"
													variant="outline"
													disabled={isPending}
													className="justify-start gap-2 font-normal"
												/>
											}
										>
											<CalendarIcon
												className="size-4 text-muted-foreground"
												aria-hidden="true"
											/>
											<span>{selectedDateLabel}</span>
										</AppPopoverTrigger>
										<AppPopoverContent className="w-auto p-0" align="start">
											<AppCalendar
												mode="single"
												selected={selectedDateObject}
												onSelect={handleSelectCalendarDate}
											/>
										</AppPopoverContent>
									</Popover>
								</Field>

								<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
									<form.AppField name="newStartMinuteOfDay">
										{(field) => (
											<field.SelectField
												label="เวลาเริ่มนัดหมายใหม่ *"
												disabled={isPending}
												options={timeSlotOptions}
											/>
										)}
									</form.AppField>

									<form.AppField name="durationMinutes">
										{(field) => (
											<field.SelectField
												label="ระยะเวลา *"
												disabled={isPending}
												options={durationOptions}
											/>
										)}
									</form.AppField>
								</div>

								<form.AppField name="newVeterinarianId">
									{(field) => (
										<field.SelectField
											label="สัตวแพทย์ผู้ตรวจ *"
											disabled={isPending}
											options={vetOptions}
										/>
									)}
								</form.AppField>

								{!slotEvaluation.isAvailable ? (
									<AppAlert
										alertType="negative"
										title="ช่วงเวลาใหม่ที่เลือกติดข้อจำกัดตารางตรวจ"
										description={slotEvaluation.hardConflicts
											.map((conflict) => conflict.message)
											.join(" · ")}
									/>
								) : slotEvaluation.advisories.length > 0 ? (
									<AppAlert
										alertType="info"
										title="ข้อมูลประกอบการลงนัด"
										description={slotEvaluation.advisories.join(" · ")}
									/>
								) : null}

								{suggestedSlots.length > 0 ? (
									<div className="flex flex-col gap-2">
										<span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
											<Sparkles
												className="size-3 text-primary"
												aria-hidden="true"
											/>
											<span>ช่วงเวลาว่างแนะนำในวันที่เลือก</span>
										</span>
										<div className="flex flex-wrap gap-2">
											{suggestedSlots.map((slot) => (
												<Button
													key={slot.startMinuteOfDay}
													type="button"
													variant="ghost"
													size="xs"
													className={BUTTON_TRANSLUCENT_IDLE}
													disabled={isPending}
													onClick={() =>
														applySuggestedStartMinute(slot.startMinuteOfDay)
													}
												>
													<Badge variant="ghost" className="tabular-nums">
														{slot.label}
													</Badge>
												</Button>
											))}
										</div>
									</div>
								) : null}

								<form.AppField name="resetConfirmationToPending">
									{(field) => (
										<Field orientation="horizontal" className="gap-3 py-1">
											<Checkbox
												id="detail-reschedule-reset-confirm"
												checked={field.state.value}
												disabled={isPending}
												onCheckedChange={(checked) =>
													field.handleChange(checked === true)
												}
											/>
											<AppFieldLabel
												htmlFor="detail-reschedule-reset-confirm"
												className="text-sm font-normal"
											>
												ตั้งสถานะใบนัดใหม่เป็น “รอยืนยันนัด” เพื่อติดตามลูกค้าอีกครั้ง
											</AppFieldLabel>
										</Field>
									)}
								</form.AppField>

								{!hasPdpaConsent ? (
									<AppAlert
										alertType="warning"
										title="เจ้าของสัตว์ไม่ยินยอมรับแจ้งเตือนอัตโนมัติ (PDPA)"
										description="ระบบระงับการส่ง LINE OA / SMS / อีเมลอัตโนมัติ กรุณาโทรแจ้งการเลื่อนนัดกับลูกค้าโดยตรง"
									/>
								) : (
									<div className="flex flex-col gap-3">
										<form.AppField name="sendReminderUpdate">
											{(field) => (
												<Field orientation="horizontal" className="gap-3 py-1">
													<Checkbox
														id="detail-reschedule-send-reminder"
														checked={field.state.value}
														disabled={isPending}
														onCheckedChange={(checked) =>
															field.handleChange(checked === true)
														}
													/>
													<AppFieldLabel
														htmlFor="detail-reschedule-send-reminder"
														className="text-sm font-normal"
													>
														ส่งข้อความแจ้งเตือนกำหนดการใหม่ให้เจ้าของสัตว์เลี้ยง
													</AppFieldLabel>
												</Field>
											)}
										</form.AppField>

										{sendReminderUpdate ? (
											<form.AppField name="reminderChannel">
												{(field) => (
													<field.SelectField
														label="ช่องทางส่งแจ้งเตือน"
														disabled={isPending}
														options={channelOptions}
													/>
												)}
											</form.AppField>
										) : null}
									</div>
								)}

								<form.AppField name="rescheduleNotes">
									{(field) => (
										<field.TextareaField
											label="หมายเหตุการเลื่อนนัด"
											rows={2}
											disabled={isPending}
											placeholder="เช่น ลูกค้าขอเลื่อนเป็นวันถัดไปช่วงเช้า..."
										/>
									)}
								</form.AppField>
							</FieldGroup>
						</form>
					</form.AppForm>
				) : null}

				<DialogFooter>
					<Button
						type="button"
						variant="outline"
						size="sm"
						disabled={isPending}
						onClick={closeDialog}
					>
						ยกเลิก
					</Button>
					<Button
						type="submit"
						form={formId}
						size="sm"
						disabled={isPending || !slotEvaluation.isAvailable}
						className="gap-2"
					>
						{isPending ? (
							<>
								<Loader2 className="size-4 animate-spin" aria-hidden="true" />
								<span>กำลังเลื่อนนัด...</span>
							</>
						) : (
							<span>ยืนยันการเลื่อนนัดหมาย</span>
						)}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
