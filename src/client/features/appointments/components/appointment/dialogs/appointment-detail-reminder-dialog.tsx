import { CalendarIcon, Clock, Loader2, Send, Sparkles } from "lucide-react";
import { useAppointmentDetailReminderDialog } from "#/client/features/appointments/hooks/appointment/use-appointment-detail-reminder-dialog";
import { AppAlert } from "#/client/shared/components/app-alert";
import { AppCalendar } from "#/client/shared/components/app-calendar";
import {
	AppFieldError,
	AppFieldLabel,
} from "#/client/shared/components/app-field";
import { BUTTON_TRANSLUCENT_IDLE } from "#/client/shared/components/app-link";
import {
	AppPopoverContent,
	AppPopoverTrigger,
} from "#/client/shared/components/app-popover";
import { AppToggleGroupItem } from "#/client/shared/components/app-toggle-group";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/client/shared/shadcn/components/ui/dialog";
import { Field, FieldGroup } from "#/client/shared/shadcn/components/ui/field";
import { Popover } from "#/client/shared/shadcn/components/ui/popover";
import { ToggleGroup } from "#/client/shared/shadcn/components/ui/toggle-group";

export function AppointmentDetailReminderDialog() {
	const {
		isOpen,
		formId,
		form,
		appointment,
		hasPdpaConsent,
		selectedChannel,
		canScheduleReminder,
		isScheduledMode,
		selectedScheduleMode,
		isDatePopoverOpen,
		setIsDatePopoverOpen,
		selectedDateObject,
		selectedDateLabel,
		scheduledTimeOptions,
		schedulePresets,
		isScheduledAfterAppointment,
		reminderTypeOptions,
		channelOptions,
		presets,
		isPending,
		handleChannelEdited,
		handleScheduleModeChange,
		handleSelectScheduledDate,
		applySchedulePreset,
		applyPreset,
		closeDialog,
		handleOpenChange,
	} = useAppointmentDetailReminderDialog();

	return (
		<Dialog open={isOpen} onOpenChange={handleOpenChange}>
			<DialogContent className="flex max-h-[85vh] flex-col gap-4 overflow-y-auto sm:max-w-lg">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						<Send className="size-4 text-primary" aria-hidden="true" />
						<span>บันทึกการติดต่อ / ส่งข้อความแจ้งเตือน</span>
					</DialogTitle>
					<DialogDescription className="text-sm leading-relaxed">
						สำหรับ{" "}
						<span className="font-medium text-foreground">
							{appointment?.petName}
						</span>{" "}
						({appointment?.ownerName} · {appointment?.ownerPhone})
					</DialogDescription>
				</DialogHeader>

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
							{!hasPdpaConsent ? (
								<AppAlert
									alertType="warning"
									title="ลูกค้าไม่รับข้อความอัตโนมัติ"
									description="ระบบอนุญาตเฉพาะช่องทาง โทรศัพท์แจ้ง (PHONE) เพื่อบันทึกผลการโทรติดต่อกับเจ้าของสัตว์เลี้ยงโดยตรง"
								/>
							) : null}

							<FieldGroup className="gap-4">
								<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
									<form.AppField
										name="channel"
										listeners={{ onChange: handleChannelEdited }}
									>
										{(field) => (
											<field.SelectField
												label="ช่องทางติดต่อ *"
												disabled={isPending}
												options={channelOptions}
											/>
										)}
									</form.AppField>

									<form.AppField name="reminderType">
										{(field) => (
											<field.SelectField
												label="วัตถุประสงค์การติดต่อ *"
												disabled={isPending}
												options={reminderTypeOptions}
											/>
										)}
									</form.AppField>
								</div>

								{canScheduleReminder ? (
									<div className="flex flex-col gap-3">
										<Field className="gap-2">
											<AppFieldLabel>กำหนดเวลาการส่ง</AppFieldLabel>
											<ToggleGroup
												multiple={false}
												size="sm"
												value={[selectedScheduleMode]}
												onValueChange={handleScheduleModeChange}
												className="flex w-full flex-wrap gap-1"
											>
												<AppToggleGroupItem
													value="IMMEDIATE"
													disabled={isPending}
												>
													<Send aria-hidden="true" />
													<span>ส่งทันที</span>
												</AppToggleGroupItem>
												<AppToggleGroupItem
													value="SCHEDULED"
													disabled={isPending}
												>
													<Clock aria-hidden="true" />
													<span>ตั้งเวลาส่งล่วงหน้า</span>
												</AppToggleGroupItem>
											</ToggleGroup>
										</Field>

										{isScheduledMode ? (
											<div className="flex flex-col gap-4 rounded-xl bg-muted/40 p-4">
												{schedulePresets.length > 0 ? (
													<div className="flex flex-col gap-2">
														<span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
															<Clock
																className="size-3 text-primary"
																aria-hidden="true"
															/>
															<span>เวลาแนะนำก่อนเวลานัด</span>
														</span>
														<div className="flex flex-wrap gap-2">
															{schedulePresets.map((preset) => (
																<Button
																	key={preset.key}
																	type="button"
																	variant="ghost"
																	size="xs"
																	className={BUTTON_TRANSLUCENT_IDLE}
																	disabled={isPending}
																	onClick={() => applySchedulePreset(preset)}
																>
																	{preset.label}
																</Button>
															))}
														</div>
													</div>
												) : null}

												<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
													<form.AppField name="scheduledDate">
														{(field) => (
															<Field
																data-invalid={
																	field.state.meta.errors.length > 0
																}
																className="gap-2"
															>
																<AppFieldLabel htmlFor="reminder-scheduled-date">
																	วันที่ส่ง
																	<span className="text-destructive">*</span>
																</AppFieldLabel>
																<Popover
																	open={isDatePopoverOpen}
																	onOpenChange={setIsDatePopoverOpen}
																>
																	<AppPopoverTrigger
																		render={
																			<Button
																				id="reminder-scheduled-date"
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
																	<AppPopoverContent
																		className="w-auto p-0"
																		align="start"
																	>
																		<AppCalendar
																			mode="single"
																			selected={selectedDateObject}
																			onSelect={handleSelectScheduledDate}
																		/>
																	</AppPopoverContent>
																</Popover>
																<AppFieldError
																	errors={field.state.meta.errors}
																/>
															</Field>
														)}
													</form.AppField>

													<form.AppField name="scheduledMinuteOfDay">
														{(field) => (
															<field.SelectField
																label="เวลาที่ส่ง *"
																disabled={isPending}
																options={scheduledTimeOptions}
															/>
														)}
													</form.AppField>
												</div>

												{isScheduledAfterAppointment ? (
													<AppAlert
														alertType="info"
														title="เวลาที่ตั้งส่งอยู่หลังเวลาเริ่มนัดหมาย"
														description="กรุณาตรวจสอบว่าต้องการตั้งเวลาส่งหลังเวลานัดจริงหรือไม่"
													/>
												) : null}
											</div>
										) : null}
									</div>
								) : null}

								<div className="flex flex-col gap-2">
									<span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
										<Sparkles
											className="size-3 text-primary"
											aria-hidden="true"
										/>
										<span>ข้อความสำเร็จรูป</span>
									</span>
									<div className="flex flex-wrap gap-2">
										{presets.map((preset) => (
											<Button
												key={preset.key}
												type="button"
												variant="ghost"
												size="xs"
												className={BUTTON_TRANSLUCENT_IDLE}
												disabled={isPending}
												onClick={() => applyPreset(preset)}
											>
												{preset.label}
											</Button>
										))}
									</div>
								</div>

								<form.AppField name="messageContent">
									{(field) => (
										<field.TextareaField
											label={
												selectedChannel === "PHONE"
													? "สรุปผลการโทรติดต่อ"
													: "ข้อความที่จะส่งให้เจ้าของสัตว์เลี้ยง"
											}
											required
											rows={4}
											disabled={isPending}
											placeholder="พิมพ์ข้อความแจ้งเตือนหรือบันทึกผลการโทรติดต่อ..."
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
						disabled={isPending}
						className="gap-2"
					>
						{isPending ? (
							<>
								<Loader2 className="size-4 animate-spin" aria-hidden="true" />
								<span>กำลังบันทึก...</span>
							</>
						) : (
							<span>
								{selectedChannel === "PHONE"
									? "บันทึกผลการโทรติดต่อ"
									: isScheduledMode
										? "ตั้งเวลาส่งข้อความ"
										: "ส่งข้อความแจ้งเตือน"}
							</span>
						)}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
