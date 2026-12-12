import { cn } from "cn";
import {
	Calendar as CalendarIcon,
	Clock,
	ClockFading,
	Scale,
	X,
} from "lucide-react";
import { usePetWeightAgeForm } from "#/client/features/pets/hooks/use-pet-weight-age-form";
import { AppCalendar } from "#/client/shared/components/app-calendar";
import {
	AppFieldDescription,
	AppFieldError,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import {
	AppInput,
	AppInputGroup,
	AppInputGroupInput,
	INPUT_GROUP_CLASSNAME,
} from "#/client/shared/components/app-input-group";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import {
	AppPopoverContent,
	AppPopoverTrigger,
} from "#/client/shared/components/app-popover";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Field } from "#/client/shared/shadcn/components/ui/field";
import {
	InputGroupAddon,
	InputGroupText,
} from "#/client/shared/shadcn/components/ui/input-group";
import {
	Popover,
	PopoverHeader,
	PopoverTrigger,
} from "#/client/shared/shadcn/components/ui/popover";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function PetWeightAgeField() {
	const {
		isEdit,
		weight,
		weightError,
		handleWeightChange,
		dateOfBirth,
		birthDateIsEstimated,
		estimatedAgeLabel,
		dateOfBirthError,
		dobTriggerRef,
		selectedDobDate,
		calendarStartMonth,
		calendarEndMonth,
		defaultDobMonth,
		isCalendarOpen,
		setIsCalendarOpen,
		handleDateSelect,
		isApproxOpen,
		handleOpenApproxChange,
		tempYears,
		tempMonths,
		tempEstimatedDob,
		handleTempYearsChange,
		handleTempMonthsChange,
		handleApplyApproxAge,
		handleClearDob,
	} = usePetWeightAgeForm();

	const isMobile = useIsMobile();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<Scale aria-hidden="true" />
				<span>น้ำหนักและอายุ</span>
			</AppFieldLegend>

			<div className="grid grid-cols-1 items-start gap-x-4 gap-y-6 sm:grid-cols-2">
				{isEdit ? (
					<Field className="gap-2">
						<AppFieldLabel htmlFor="pet-weight">
							น้ำหนักแรกรับ (ตอนลงทะเบียน)
						</AppFieldLabel>
						<AppInputGroup className="bg-muted/40">
							<InputGroupAddon align="inline-start">
								<Scale
									className="size-4 text-muted-foreground"
									aria-hidden="true"
								/>
							</InputGroupAddon>
							<AppInputGroupInput
								id="pet-weight"
								type="text"
								readOnly
								aria-readonly="true"
								aria-describedby="pet-weight-description"
								value={weight.trim() ? weight : "ไม่ได้ระบุตอนลงทะเบียน"}
								className={cn(
									"tabular-nums",
									!weight.trim() && "text-muted-foreground",
								)}
							/>
							{weight.trim() ? (
								<InputGroupAddon align="inline-end">
									<InputGroupText>กก.</InputGroupText>
								</InputGroupAddon>
							) : null}
						</AppInputGroup>
						<AppFieldDescription id="pet-weight-description">
							บันทึกน้ำหนักต่อเนื่องได้ที่แท็บ &ldquo;ชั่งน้ำหนัก&rdquo; ในหน้ารายละเอียดสัตว์เลี้ยง
						</AppFieldDescription>
					</Field>
				) : (
					<Field data-invalid={Boolean(weightError)} className="gap-2">
						<AppFieldLabel htmlFor="pet-weight">
							น้ำหนักเริ่มต้น (ไม่บังคับ)
						</AppFieldLabel>
						<AppInputGroup>
							<InputGroupAddon align="inline-start">
								<Scale
									className="size-4 text-muted-foreground"
									aria-hidden="true"
								/>
							</InputGroupAddon>
							<AppInputGroupInput
								id="pet-weight"
								type="text"
								inputMode="decimal"
								placeholder="เช่น 4.5"
								value={weight}
								onChange={handleWeightChange}
								aria-invalid={Boolean(weightError)}
								aria-describedby={
									weightError ? "pet-weight-error" : "pet-weight-description"
								}
								className="tabular-nums placeholder:text-sm"
							/>
							<InputGroupAddon align="inline-end">
								<InputGroupText>กก.</InputGroupText>
							</InputGroupAddon>
						</AppInputGroup>
						{weightError ? (
							<AppFieldError id="pet-weight-error">{weightError}</AppFieldError>
						) : (
							<AppFieldDescription id="pet-weight-description">
								ใช้เป็นน้ำหนักแรกรับสำหรับการคำนวณขนาดยาและประเมินสุขภาพ
							</AppFieldDescription>
						)}
					</Field>
				)}

				<Field data-invalid={Boolean(dateOfBirthError)} className="gap-2">
					<AppFieldLabel htmlFor="pet-dob-field">
						วันเกิด / อายุ (ไม่บังคับ)
					</AppFieldLabel>

					<div className="flex items-center gap-2">
						<Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
							<AppPopoverTrigger
								id="pet-dob-field"
								render={
									<Button
										ref={dobTriggerRef}
										type="button"
										variant="ghost"
										aria-invalid={Boolean(dateOfBirthError)}
										aria-describedby={
											dateOfBirthError
												? "pet-dob-description pet-dob-error"
												: "pet-dob-description"
										}
										className={cn(
											INPUT_GROUP_CLASSNAME,
											"min-w-0 flex-1 justify-start text-left font-normal",
											!dateOfBirth && "text-muted-foreground",
										)}
									/>
								}
							>
								{dateOfBirth ? (
									<div className="flex w-full min-w-0 items-center justify-between gap-2">
										<div className="flex min-w-0 items-center gap-2">
											<CalendarIcon
												className="size-4 shrink-0 text-muted-foreground"
												aria-hidden="true"
											/>
											<span className="truncate text-foreground tabular-nums">
												{formatThaiShortDate(dateOfBirth)}
											</span>
										</div>
										{birthDateIsEstimated && estimatedAgeLabel ? (
											<Badge
												variant="secondary"
												className="shrink-0 font-normal tabular-nums"
											>
												{estimatedAgeLabel}
											</Badge>
										) : null}
									</div>
								) : (
									<div className="flex min-w-0 items-center gap-2">
										<CalendarIcon
											className="size-4 shrink-0 text-muted-foreground"
											aria-hidden="true"
										/>
										<span className="truncate">เลือกวันเกิด</span>
									</div>
								)}
							</AppPopoverTrigger>
							<AppPopoverContent className="w-auto p-0" align="start">
								<AppCalendar
									mode="single"
									captionLayout="dropdown"
									selected={selectedDobDate}
									onSelect={handleDateSelect}
									startMonth={calendarStartMonth}
									endMonth={calendarEndMonth}
									defaultMonth={defaultDobMonth}
									disabled={{ after: calendarEndMonth }}
								/>
							</AppPopoverContent>
						</Popover>

						{dateOfBirth ? (
							<Button
								type="button"
								variant="ghost"
								size="icon"
								onClick={handleClearDob}
								aria-label="ล้างวันเกิด"
								title="ล้างวันเกิด"
								className={`shrink-0 ${BUTTON_TRANSLUCENT_HOVER}`}
							>
								<X className="size-4" aria-hidden="true" />
							</Button>
						) : (
							<Popover
								open={isApproxOpen}
								onOpenChange={handleOpenApproxChange}
							>
								<PopoverTrigger
									render={
										<Button
											type="button"
											size="default"
											variant={birthDateIsEstimated ? "default" : "ghost"}
											className={`shrink-0 ${BUTTON_TRANSLUCENT_HOVER}`}
										/>
									}
								>
									<ClockFading data-icon="inline-start" aria-hidden="true" />
									<span>ประมาณ</span>
								</PopoverTrigger>
								<AppPopoverContent align="end" side="top" className="w-72 p-4">
									<PopoverHeader className="flex flex-row items-center justify-between gap-2 pb-1">
										<div className="flex items-center gap-2 truncate font-semibold text-foreground">
											<Clock
												className="size-4 shrink-0 text-primary"
												aria-hidden="true"
											/>
											<span className="text-sm">คำนวณวันเกิดโดยประมาณ</span>
										</div>
										<Badge variant="secondary" className="tabular-nums">
											{formatThaiShortDate(tempEstimatedDob)}
										</Badge>
									</PopoverHeader>
									<p className="pb-2 text-xs leading-relaxed text-muted-foreground">
										ระบุอายุโดยประมาณของสัตว์เลี้ยงเพื่อคำนวณวันเกิดอัตโนมัติ
									</p>
									<div className="grid grid-cols-2 gap-4">
										<div className="flex flex-col gap-2">
											<AppFieldLabel htmlFor="estimated-years">ปี</AppFieldLabel>
											<AppInput
												id="estimated-years"
												type="number"
												inputMode="numeric"
												min={0}
												max={50}
												value={tempYears || ""}
												placeholder="0"
												onChange={handleTempYearsChange}
												className="h-8 text-sm"
											/>
										</div>
										<div className="flex flex-col gap-2">
											<AppFieldLabel htmlFor="estimated-months">
												เดือน
											</AppFieldLabel>
											<AppInput
												id="estimated-months"
												type="number"
												inputMode="numeric"
												min={0}
												max={11}
												value={tempMonths || ""}
												placeholder="0"
												onChange={handleTempMonthsChange}
												className="h-8 text-sm"
											/>
										</div>
									</div>
									<div className="flex items-center justify-between border-t pt-4">
										{birthDateIsEstimated ? (
											<Button
												type="button"
												variant="ghost"
												size={isMobile ? "xs" : "sm"}
												onClick={handleClearDob}
												className="text-destructive hover:bg-destructive/10"
											>
												ล้างค่า
											</Button>
										) : (
											<div />
										)}
										<div className="flex items-center gap-2">
											<Button
												type="button"
												variant="ghost"
												className={BUTTON_TRANSLUCENT_HOVER}
												size={isMobile ? "xs" : "sm"}
												onClick={() => handleOpenApproxChange(false)}
											>
												ยกเลิก
											</Button>
											<Button
												type="button"
												variant="default"
												size={isMobile ? "xs" : "sm"}
												onClick={handleApplyApproxAge}
											>
												นำไปใช้
											</Button>
										</div>
									</div>
								</AppPopoverContent>
							</Popover>
						)}
					</div>

					<AppFieldDescription id="pet-dob-description">
						เลือกวันที่จริง หรือกด &ldquo;ประมาณอายุ&rdquo; หากไม่ทราบวันเกิดที่แน่นอน
					</AppFieldDescription>
					{dateOfBirthError ? (
						<AppFieldError id="pet-dob-error">{dateOfBirthError}</AppFieldError>
					) : null}
				</Field>
			</div>
		</AppFieldSet>
	);
}
