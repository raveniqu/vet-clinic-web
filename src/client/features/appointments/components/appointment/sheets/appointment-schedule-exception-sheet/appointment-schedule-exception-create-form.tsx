import { cn } from "cn";
import {
	Calendar,
	CalendarPlus,
	Clock,
	ClockAlert,
	ExternalLink,
	Info,
	Sparkles,
} from "lucide-react";
import { useAppointmentScheduleExceptionCreateForm } from "#/client/features/appointments/hooks/appointment/use-appointment-schedule-exception-create-form";
import type { ScheduleExceptionIntent } from "#/client/features/appointments/models/appointment/appointment-schedule-exception.model";
import { AppAlert } from "#/client/shared/components/app-alert";
import { AppCalendar } from "#/client/shared/components/app-calendar";
import {
	AppFieldDescription,
	AppFieldError,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
	AppFieldTitle,
} from "#/client/shared/components/app-field";
import {
	AppPopoverContent,
	AppPopoverTrigger,
} from "#/client/shared/components/app-popover";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Field,
	FieldContent,
	FieldGroup,
} from "#/client/shared/shadcn/components/ui/field";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import { Popover } from "#/client/shared/shadcn/components/ui/popover";
import {
	RadioGroup,
	RadioGroupItem,
} from "#/client/shared/shadcn/components/ui/radio-group";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import type { ScheduleExceptionTypeDto } from "#/shared/schemas/appointments/appointment-enums.schema";

export function AppointmentScheduleExceptionCreateForm() {
	const {
		formId,
		form,
		intent,
		intentOptions,
		exceptionType,
		typeMeta,
		blockTypeOptions,
		vetOptions,
		selectedDateObj,
		selectedDateLabel,
		isDatePopoverOpen,
		setIsDatePopoverOpen,
		startTimeOptions,
		endTimeOptions,
		activeDurationMinutes,
		durationPresets,
		lunchPresetLabel,
		scheduleContextSummary,
		evaluation,
		isSubmitting,
		handleIntentSelect,
		handleSelectExceptionType,
		handleDateSelect,
		handleStartMinuteChange,
		applyDurationPreset,
		applyLunchPreset,
		handleOpenCollidingAppointment,
	} = useAppointmentScheduleExceptionCreateForm();

	const isBlockedByRules = evaluation !== null && !evaluation.canSave;

	return (
		<form.AppForm>
			<form
				id={formId}
				className="flex flex-col gap-4 p-px"
				onSubmit={(event) => {
					event.preventDefault();
					event.stopPropagation();
					void form.handleSubmit();
				}}
			>
				{/* Section 1: Dual Intent + Exception Type */}
				<AppFieldSet className="gap-4">
					<AppFieldLegend className="text-sm! sm:text-base!">
						<ClockAlert aria-hidden="true" />
						<span>เลือกรูปแบบการปรับตารางเวลา</span>
					</AppFieldLegend>

					<FieldGroup className="gap-4">
						<Field className="gap-2">
							<AppFieldLabel>เจตนาของการตั้งค่า</AppFieldLabel>
							<RadioGroup
								value={intent}
								onValueChange={(nextValue) =>
									handleIntentSelect(nextValue as ScheduleExceptionIntent)
								}
								className="grid grid-cols-1 gap-2 sm:grid-cols-2"
							>
								{intentOptions.map((option) => {
									const isSelected = intent === option.intent;
									const IconComponent =
										option.intent === "EXTRA_OPEN" ? CalendarPlus : ClockAlert;
									const inputId = `exc-intent-${option.intent}`;
									return (
										<AppFieldLabel
											key={option.intent}
											htmlFor={inputId}
											className="cursor-pointer"
										>
											<Field
												orientation="horizontal"
												className="w-full items-start justify-between gap-3 p-3"
											>
												<div className="flex min-w-0 flex-1 items-start gap-3">
													<div
														className={cn(
															"flex size-8 shrink-0 items-center justify-center rounded-full transition-colors",
															isSelected
																? "bg-primary text-primary-foreground"
																: "bg-muted text-muted-foreground",
														)}
													>
														<IconComponent
															className="size-4"
															aria-hidden="true"
														/>
													</div>
													<FieldContent className="gap-1">
														<AppFieldTitle className="text-sm font-semibold">
															{option.label}
														</AppFieldTitle>
														<AppFieldDescription>
															{option.description}
														</AppFieldDescription>
													</FieldContent>
												</div>
												<RadioGroupItem id={inputId} value={option.intent} />
											</Field>
										</AppFieldLabel>
									);
								})}
							</RadioGroup>
						</Field>

						{intent === "BLOCK" ? (
							<Field className="gap-2">
								<AppFieldLabel>ประเภทการกันเวลา</AppFieldLabel>
								<RadioGroup
									value={exceptionType}
									onValueChange={(nextValue) =>
										handleSelectExceptionType(
											nextValue as ScheduleExceptionTypeDto,
										)
									}
									className="grid grid-cols-1 gap-2 sm:grid-cols-2"
								>
									{blockTypeOptions.map((option) => {
										const inputId = `exc-block-type-${option.type}`;
										return (
											<AppFieldLabel
												key={option.type}
												htmlFor={inputId}
												className="cursor-pointer"
											>
												<Field
													orientation="horizontal"
													className="w-full items-start justify-between gap-3 p-3"
												>
													<FieldContent className="gap-1">
														<AppFieldTitle className="text-sm font-semibold">
															{option.label}
														</AppFieldTitle>
														<AppFieldDescription>
															{option.shortSummary}
														</AppFieldDescription>
													</FieldContent>
													<RadioGroupItem id={inputId} value={option.type} />
												</Field>
											</AppFieldLabel>
										);
									})}
								</RadioGroup>
							</Field>
						) : (
							<AppAlert
								alertType="info"
								title={typeMeta.label}
								description={typeMeta.shortSummary}
							/>
						)}
					</FieldGroup>
				</AppFieldSet>

				{/* Section 2: Vet, Date & Time Range */}
				<AppFieldSet className="gap-4">
					<AppFieldLegend className="text-sm! sm:text-base!">
						<Clock aria-hidden="true" />
						<span>สัตวแพทย์ วัน และช่วงเวลา</span>
					</AppFieldLegend>

					<FieldGroup className="gap-4">
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<form.AppField name="veterinarianId">
								{(field) => (
									<field.SelectField
										label="สัตวแพทย์"
										placeholder="เลือกสัตวแพทย์"
										options={vetOptions}
										disabled={isSubmitting}
									/>
								)}
							</form.AppField>

							<form.Field name="exceptionDate">
								{(field) => {
									const firstError =
										typeof field.state.meta.errors[0] === "string"
											? field.state.meta.errors[0]
											: undefined;
									return (
										<Field className="gap-2">
											<AppFieldLabel htmlFor="exc-create-date-trigger">
												วันที่
											</AppFieldLabel>
											<Popover
												open={isDatePopoverOpen}
												onOpenChange={setIsDatePopoverOpen}
											>
												<AppPopoverTrigger
													render={
														<Button
															id="exc-create-date-trigger"
															type="button"
															variant="outline"
															disabled={isSubmitting}
															className="w-full justify-start gap-2 font-normal tabular-nums"
														/>
													}
												>
													<Calendar aria-hidden="true" />
													<span>{selectedDateLabel}</span>
												</AppPopoverTrigger>
												<AppPopoverContent className="w-auto p-2" align="start">
													<AppCalendar
														mode="single"
														selected={selectedDateObj}
														defaultMonth={selectedDateObj}
														onSelect={handleDateSelect}
													/>
												</AppPopoverContent>
											</Popover>
											{firstError ? (
												<AppFieldError>{firstError}</AppFieldError>
											) : null}
										</Field>
									);
								}}
							</form.Field>
						</div>

						{/* Live Clinic & Vet Duty Context Card */}
						<Item variant="muted" className="items-start gap-3 p-3">
							<ItemMedia variant="icon">
								<Info className="text-primary" aria-hidden="true" />
							</ItemMedia>
							<ItemContent className="min-w-0 gap-1">
								<ItemTitle className="line-clamp-none text-sm font-medium text-foreground">
									ข้อมูลตารางเวลาวันที่ {selectedDateLabel} (
									{scheduleContextSummary.vetShortName})
								</ItemTitle>
								<ItemDescription className="line-clamp-none text-xs leading-relaxed tabular-nums">
									เวลาทำการคลินิก: {scheduleContextSummary.businessHoursLabel} ·
									เวรปกติสัตวแพทย์: {scheduleContextSummary.dutyLabel}
								</ItemDescription>
							</ItemContent>
						</Item>

						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<form.AppField
								name="startMinuteOfDay"
								listeners={{ onChange: handleStartMinuteChange }}
							>
								{(field) => (
									<field.SelectField
										label="เริ่มเวลา"
										placeholder="เลือกเวลาเริ่ม"
										options={startTimeOptions}
										disabled={isSubmitting}
									/>
								)}
							</form.AppField>

							<form.AppField name="endMinuteOfDay">
								{(field) => (
									<field.SelectField
										label="ถึงเวลา"
										placeholder="เลือกเวลาสิ้นสุด"
										options={endTimeOptions}
										disabled={isSubmitting}
										description={
											activeDurationMinutes > 0
												? `รวมระยะเวลา ${activeDurationMinutes} นาที`
												: undefined
										}
									/>
								)}
							</form.AppField>
						</div>

						{/* One-click Duration & Common Presets */}
						<div className="flex flex-col gap-2">
							<span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
								<Sparkles className="size-3 text-primary" aria-hidden="true" />
								<span>เลือกช่วงเวลาด่วน</span>
							</span>
							<div className="flex flex-wrap gap-2">
								{durationPresets.map((preset) => (
									<Button
										key={preset.minutes}
										type="button"
										variant={
											activeDurationMinutes === preset.minutes
												? "default"
												: "outline"
										}
										size="xs"
										disabled={isSubmitting}
										onClick={() => applyDurationPreset(preset.minutes)}
										className={cn(
											activeDurationMinutes !== preset.minutes &&
												"bg-transparent",
										)}
									>
										{preset.label}
									</Button>
								))}
								<Button
									type="button"
									variant="outline"
									size="xs"
									disabled={isSubmitting}
									onClick={applyLunchPreset}
									className="bg-transparent"
								>
									{lunchPresetLabel}
								</Button>
							</div>
						</div>

						<Separator />

						<form.AppField name="reason">
							{(field) => (
								<field.TextareaField
									label="เหตุผล / รายละเอียดเพิ่มเติม"
									rows={2}
									disabled={isSubmitting}
									placeholder="เช่น ผ่าตัดทำหมันสุนัขใหญ่, ประชุมเคส หรือ เปิดตรวจรอบพิเศษ..."
								/>
							)}
						</form.AppField>
					</FieldGroup>
				</AppFieldSet>

				{/* Live Validation / Conflicts / Advisories */}
				{isBlockedByRules ? (
					<AppAlert
						alertType="negative"
						title="ยังไม่สามารถบันทึกช่วงเวลาพิเศษนี้ได้"
						description={
							<div className="flex flex-col gap-2">
								{evaluation.conflicts.map((conflict) => (
									<span
										key={`${conflict.code}-${conflict.message}`}
										className="leading-relaxed"
									>
										{conflict.message}
									</span>
								))}
								{evaluation.impactedAppointments.length > 0 ? (
									<div className="flex flex-wrap gap-2 pt-1">
										{evaluation.impactedAppointments.map((apt) => (
											<Button
												key={apt.appointmentId}
												type="button"
												variant="outline"
												size="xs"
												onClick={() =>
													handleOpenCollidingAppointment(apt.appointmentId)
												}
											>
												<ExternalLink aria-hidden="true" />
												<span className="tabular-nums">
													จัดการ {apt.appointmentNumber} ({apt.petName})
												</span>
											</Button>
										))}
									</div>
								) : null}
							</div>
						}
					/>
				) : evaluation && evaluation.advisories.length > 0 ? (
					<AppAlert
						alertType="info"
						title="ข้อมูลเพิ่มเติม"
						description={evaluation.advisories.join(" · ")}
					/>
				) : null}
			</form>
		</form.AppForm>
	);
}
