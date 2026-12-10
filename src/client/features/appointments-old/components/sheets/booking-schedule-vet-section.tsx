import { AlertTriangle, Calendar, CheckCircle2, Clock } from "lucide-react";
import { useAppointmentBookingSheet } from "#/client/features/appointments-old/hooks/use-appointment-booking-sheet";
import { AppCalendar } from "#/client/shared/components/app-calendar";
import {
	AppFieldDescription,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import {
	AppPopoverContent,
	AppPopoverTrigger,
} from "#/client/shared/components/app-popover";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Field, FieldGroup } from "#/client/shared/shadcn/components/ui/field";
import { Popover } from "#/client/shared/shadcn/components/ui/popover";
import {
	Select,
	SelectGroup,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";

export function BookingScheduleVetSection() {
	const {
		isEdit,
		draft,
		selectedDateObj,
		isDatePopoverOpen,
		setIsDatePopoverOpen,
		handleDateSelect,
		startTimeOptions,
		handleStartTimeChange,
		durationOptions,
		handleDurationChange,
		vetOptions,
		handleVetChange,
		slotEvaluation,
		suggestedSlots,
		applySuggestedSlot,
	} = useAppointmentBookingSheet();

	if (!draft) return null;

	return (
		<AppFieldSet className="gap-4" data-booking-section="schedule">
			<AppFieldLegend className="flex items-center gap-2">
				<Clock className="size-4 text-primary" aria-hidden="true" />
				<span>วัน เวลา และสัตวแพทย์ผู้รับตรวจ</span>
			</AppFieldLegend>

			<FieldGroup className="gap-4">
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<Field className="gap-2">
						<AppFieldLabel>วันที่นัดหมาย</AppFieldLabel>
						{isEdit ? (
							<Button
								type="button"
								variant="outline"
								disabled
								className="justify-start tabular-nums"
							>
								<Calendar data-icon="inline-start" aria-hidden="true" />
								<span>{formatThaiShortDate(draft.appointmentDate)}</span>
							</Button>
						) : (
							<Popover
								open={isDatePopoverOpen}
								onOpenChange={setIsDatePopoverOpen}
							>
								<AppPopoverTrigger
									render={
										<Button
											type="button"
											variant="outline"
											className="justify-start tabular-nums"
										/>
									}
								>
									<Calendar data-icon="inline-start" aria-hidden="true" />
									<span>{formatThaiShortDate(draft.appointmentDate)}</span>
								</AppPopoverTrigger>
								<AppPopoverContent align="start" className="w-auto p-4">
									<AppCalendar
										mode="single"
										selected={selectedDateObj}
										onSelect={handleDateSelect}
									/>
								</AppPopoverContent>
							</Popover>
						)}
						{isEdit ? (
							<AppFieldDescription>
								หากต้องการเปลี่ยนวัน/เวลา ให้ใช้ “เลื่อนนัดหมาย” เพื่อรักษาประวัติใบนัดเดิม
							</AppFieldDescription>
						) : null}
					</Field>

					<Field className="gap-2">
						<AppFieldLabel htmlFor="booking-vet">สัตวแพทย์</AppFieldLabel>
						<Select
							items={vetOptions}
							value={
								draft.veterinarianId === null
									? "UNASSIGNED"
									: String(draft.veterinarianId)
							}
							onValueChange={handleVetChange}
						>
							<AppSelectTrigger id="booking-vet" className="w-full">
								<SelectValue />
							</AppSelectTrigger>
							<AppSelectContent>
								<SelectGroup>
									{vetOptions.map((option) => (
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
				</div>

				{!isEdit ? (
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<Field className="gap-2">
							<AppFieldLabel htmlFor="booking-start-time">
								เวลาเริ่มต้น
							</AppFieldLabel>
							<Select
								items={startTimeOptions}
								value={String(draft.startMinuteOfDay)}
								onValueChange={handleStartTimeChange}
							>
								<AppSelectTrigger id="booking-start-time" className="w-full">
									<SelectValue />
								</AppSelectTrigger>
								<AppSelectContent>
									<SelectGroup>
										{startTimeOptions.map((option) => (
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

						<Field className="gap-2">
							<AppFieldLabel htmlFor="booking-duration">
								ระยะเวลาที่ใช้
							</AppFieldLabel>
							<Select
								items={durationOptions}
								value={String(draft.durationMinutes)}
								onValueChange={handleDurationChange}
							>
								<AppSelectTrigger id="booking-duration" className="w-full">
									<SelectValue />
								</AppSelectTrigger>
								<AppSelectContent>
									<SelectGroup>
										{durationOptions.map((option) => (
											<SelectItem key={option.value} value={option.value}>
												{option.label}
											</SelectItem>
										))}
									</SelectGroup>
								</AppSelectContent>
							</Select>
						</Field>
					</div>
				) : null}

				{slotEvaluation.isAvailable ? (
					<Alert className="gap-2 has-[>svg]:gap-x-4">
						<CheckCircle2 className="size-4 text-success" aria-hidden="true" />
						<AlertTitle className="text-sm font-semibold">
							ช่วงเวลานี้ว่างและพร้อมนัดหมาย
						</AlertTitle>
						<AlertDescription className="text-sm leading-relaxed">
							{slotEvaluation.advisories.length > 0
								? slotEvaluation.advisories.join(" · ")
								: "ผ่านการตรวจสอบเวลาทำการคลินิก ตารางเวร วันลา และไม่มีนัดซ้อน"}
						</AlertDescription>
					</Alert>
				) : (
					<Alert variant="destructive" className="gap-2 has-[>svg]:gap-x-4">
						<AlertTriangle className="size-4" aria-hidden="true" />
						<AlertTitle className="text-sm font-semibold">
							ช่วงเวลาที่เลือกไม่สามารถจองได้
						</AlertTitle>
						<AlertDescription className="flex flex-col gap-2 text-sm leading-relaxed">
							{slotEvaluation.hardConflicts.map((conflict) => (
								<span key={`${conflict.code}-${conflict.message}`}>
									· {conflict.message}
								</span>
							))}
							{isEdit ? (
								<span className="text-muted-foreground">
									โปรดเลือกสัตวแพทย์ท่านอื่นที่ว่างในเวลานี้ หรือใช้เมนู “เลื่อนนัดหมาย”
									เพื่อย้ายวันและเวลาใหม่
								</span>
							) : null}
							{suggestedSlots.length > 0 ? (
								<div className="flex flex-col gap-2 pt-2">
									<span className="font-medium text-foreground">
										สล็อตว่างแนะนำในวันเดียวกัน:
									</span>
									<div className="flex flex-wrap gap-2">
										{suggestedSlots.map((slot) => (
											<Button
												key={slot.startMinuteOfDay}
												type="button"
												variant="outline"
												size="sm"
												onClick={() =>
													applySuggestedSlot(slot.startMinuteOfDay)
												}
												className="tabular-nums"
											>
												{slot.label}
											</Button>
										))}
									</div>
								</div>
							) : null}
						</AlertDescription>
					</Alert>
				)}
			</FieldGroup>
		</AppFieldSet>
	);
}
