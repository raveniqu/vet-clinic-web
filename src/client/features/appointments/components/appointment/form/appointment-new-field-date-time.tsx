import { Clock } from "lucide-react";
import { useAppointmentNewFieldDateTime } from "#/client/features/appointments/hooks/appointment/use-appointment-new-field-date-time";
import { AppAlert } from "#/client/shared/components/app-alert";
import { AppDatePicker } from "#/client/shared/components/app-date-picker";
import {
	AppFieldError,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Field, FieldGroup } from "#/client/shared/shadcn/components/ui/field";

export function AppointmentNewFieldDateTime() {
	const {
		hasDraft,
		form,
		selectedDateObj,
		formattedDateLabel,
		isDatePopoverOpen,
		setIsDatePopoverOpen,
		handleDateSelect,
		startTimeOptions,
		durationOptions,
		endTimeLabel,
		vetOptions,
		slotEvaluation,
		nextAvailableSlots,
		handleApplySuggestedSlot,
		handleScheduleFieldEdited,
		handleDurationFieldEdited,
		scheduleFieldError,
	} = useAppointmentNewFieldDateTime();

	if (!hasDraft) return null;

	return (
		<AppFieldSet className="gap-4">
			<AppFieldLegend>
				<Clock />
				<span>วัน เวลา และสัตวแพทย์</span>
			</AppFieldLegend>

			<FieldGroup className="gap-4">
				<Field className="gap-2">
					<AppFieldLabel htmlFor="appointment-new-date-trigger">
						วันที่นัดหมาย
					</AppFieldLabel>
					<AppDatePicker
						id="appointment-new-date-trigger"
						open={isDatePopoverOpen}
						onOpenChange={setIsDatePopoverOpen}
						valueLabel={formattedDateLabel || undefined}
						placeholder="เลือกวันที่นัดหมาย"
						selected={selectedDateObj}
						defaultMonth={selectedDateObj}
						onSelect={handleDateSelect}
					/>
				</Field>

				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<form.AppField
						name="startMinuteOfDay"
						listeners={{ onChange: handleScheduleFieldEdited }}
					>
						{(field) => (
							<field.SelectField
								label="เวลาเริ่มนัดหมาย"
								placeholder="เลือกเวลาเริ่ม"
								options={startTimeOptions}
							/>
						)}
					</form.AppField>

					<form.AppField
						name="durationMinutes"
						listeners={{ onChange: handleDurationFieldEdited }}
					>
						{(field) => (
							<field.SelectField
								label="ระยะเวลาตรวจ"
								placeholder="เลือกระยะเวลา"
								options={durationOptions}
								description={
									endTimeLabel ? `สิ้นสุดโดยประมาณ ${endTimeLabel}` : undefined
								}
							/>
						)}
					</form.AppField>
				</div>

				<form.AppField
					name="veterinarianId"
					listeners={{ onChange: handleScheduleFieldEdited }}
				>
					{(field) => (
						<field.SelectField
							label="สัตวแพทย์ผู้รับตรวจ"
							placeholder="เลือกสัตวแพทย์"
							options={vetOptions}
						/>
					)}
				</form.AppField>

				{!slotEvaluation.isAvailable ? (
					<AppAlert
						alertType="negative"
						title="ช่วงเวลานี้ไม่สามารถจองได้"
						description={
							<div className="flex flex-col gap-2">
								{slotEvaluation.hardConflicts.map((conflict) => (
									<span key={conflict.message}>{conflict.message}</span>
								))}
								{nextAvailableSlots.length > 0 ? (
									<div className="flex flex-wrap items-center gap-2 pt-1">
										<span className="text-xs font-medium text-foreground">
											เวลาว่างแนะนำ:
										</span>
										{nextAvailableSlots.map((slot) => (
											<Button
												key={`${slot.appointmentDate}-${slot.startMinuteOfDay}-${slot.veterinarianId}`}
												type="button"
												variant="outline"
												size="xs"
												onClick={() => handleApplySuggestedSlot(slot)}
											>
												{formatThaiShortDate(slot.appointmentDate)}{" "}
												{slot.timeRangeLabel} ({slot.vetName})
											</Button>
										))}
									</div>
								) : null}
							</div>
						}
					/>
				) : slotEvaluation.advisories.length > 0 ? (
					<AppAlert
						alertType="warning"
						title="หมายเหตุช่วงเวลา"
						description={slotEvaluation.advisories.join(" · ")}
					/>
				) : null}

				{scheduleFieldError ? (
					<AppFieldError>{scheduleFieldError}</AppFieldError>
				) : null}
			</FieldGroup>
		</AppFieldSet>
	);
}
