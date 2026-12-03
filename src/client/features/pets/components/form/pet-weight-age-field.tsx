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
	PopoverContent,
	PopoverHeader,
	PopoverTrigger,
} from "#/client/shared/shadcn/components/ui/popover";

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

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<Scale aria-hidden="true" />
				<span>น้ำหนักและอายุ</span>
			</AppFieldLegend>

			<div className="grid grid-cols-1 items-start gap-x-3 gap-y-6 sm:grid-cols-2">
				{isEdit ? (
					<Field>
						<AppFieldLabel htmlFor="pet-weight">
							น้ำหนักแรกรับ (ตอนลงทะเบียน)
						</AppFieldLabel>
						<AppInputGroup className="bg-muted/40">
							<InputGroupAddon align="inline-start">
								<Scale
									className="size-3.5 text-muted-foreground"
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
									"py-0.5 tabular-nums",
									!weight.trim() && "text-muted-foreground",
								)}
							/>
							{weight.trim() ? (
								<InputGroupAddon align="inline-end">
									<InputGroupText className="text-xs">กก.</InputGroupText>
								</InputGroupAddon>
							) : null}
						</AppInputGroup>
						<AppFieldDescription id="pet-weight-description">
							บันทึกน้ำหนักต่อเนื่องได้ที่แท็บ &ldquo;ชั่งน้ำหนัก&rdquo; ในหน้ารายละเอียดสัตว์เลี้ยง
						</AppFieldDescription>
					</Field>
				) : (
					<Field data-invalid={Boolean(weightError)}>
						<AppFieldLabel htmlFor="pet-weight">
							น้ำหนักเริ่มต้น (ไม่บังคับ)
						</AppFieldLabel>
						<AppInputGroup>
							<InputGroupAddon align="inline-start">
								<Scale
									className="size-3.5 text-muted-foreground"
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
								className="py-0.5 tabular-nums placeholder:text-xs"
							/>
							<InputGroupAddon align="inline-end">
								<InputGroupText className="text-xs">กก.</InputGroupText>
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
					<div className="flex items-center justify-between gap-2">
						<AppFieldLabel htmlFor="pet-dob-field">
							วันเกิด / อายุ (ไม่บังคับ)
						</AppFieldLabel>

						<Popover open={isApproxOpen} onOpenChange={handleOpenApproxChange}>
							<PopoverTrigger
								render={
									<Button
										type="button"
										size="xs"
										variant={birthDateIsEstimated ? "default" : "outline"}
										className="h-6 gap-1 px-2 text-xs"
									/>
								}
							>
								<ClockFading className="size-3" aria-hidden="true" />
								<span>ประมาณอายุ</span>
							</PopoverTrigger>
							<PopoverContent
								align="end"
								side="top"
								className="w-68 bg-transparent p-3 backdrop-blur-md"
							>
								<PopoverHeader className="flex flex-row items-center justify-between pb-1">
									<div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
										<Clock
											className="size-3.5 text-primary"
											aria-hidden="true"
										/>
										<span>คำนวณวันเกิดโดยประมาณ</span>
									</div>
									<Badge
										variant="secondary"
										className="px-1.5 py-0 text-[10px] tabular-nums"
									>
										{formatThaiShortDate(tempEstimatedDob)}
									</Badge>
								</PopoverHeader>
								<p className="pb-2 text-[11px] text-muted-foreground">
									ระบุอายุโดยประมาณของสัตว์เลี้ยงเพื่อคำนวณวันเกิดอัตโนมัติ
								</p>
								<div className="grid grid-cols-2 gap-2.5">
									<div className="flex flex-col gap-1">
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
											className="h-8 text-xs tabular-nums"
										/>
									</div>
									<div className="flex flex-col gap-1">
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
											className="h-8 text-xs tabular-nums"
										/>
									</div>
								</div>
								<div className="flex items-center justify-between border-t pt-4">
									{birthDateIsEstimated ? (
										<Button
											type="button"
											variant="ghost"
											size="xs"
											onClick={handleClearDob}
											className="text-xs text-destructive hover:bg-destructive/10"
										>
											ล้างค่า
										</Button>
									) : (
										<div />
									)}
									<div className="flex items-center gap-2">
										<Button
											type="button"
											variant="outline"
											size="xs"
											onClick={() => handleOpenApproxChange(false)}
											className="text-xs"
										>
											ยกเลิก
										</Button>
										<Button
											type="button"
											variant="default"
											size="xs"
											onClick={handleApplyApproxAge}
											className="text-xs"
										>
											นำไปใช้
										</Button>
									</div>
								</div>
							</PopoverContent>
						</Popover>
					</div>

					<div className="flex items-center gap-2">
						<Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
							<PopoverTrigger
								id="pet-dob-field"
								render={
									<Button
										ref={dobTriggerRef}
										type="button"
										variant="ghost"
										aria-invalid={Boolean(dateOfBirthError)}
										aria-describedby={
											dateOfBirthError ? "pet-dob-error" : undefined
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
												className="shrink-0 px-1.5 py-0 text-[11px] font-normal tabular-nums"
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
										<span className="truncate">เลือกวันเกิด (ไม่บังคับ)</span>
									</div>
								)}
							</PopoverTrigger>
							<PopoverContent
								className="w-auto bg-transparent p-0 backdrop-blur-md"
								align="start"
							>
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
							</PopoverContent>
						</Popover>

						{dateOfBirth ? (
							<Button
								type="button"
								variant="ghost"
								size="icon"
								onClick={handleClearDob}
								aria-label="ล้างวันเกิด"
								title="ล้างวันเกิด"
								className="shrink-0"
							>
								<X className="size-4" aria-hidden="true" />
							</Button>
						) : null}
					</div>
					{dateOfBirthError ? (
						<AppFieldError id="pet-dob-error">{dateOfBirthError}</AppFieldError>
					) : null}
				</Field>
			</div>
		</AppFieldSet>
	);
}
