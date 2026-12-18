import { Calendar as CalendarIcon } from "lucide-react";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	AppFieldDescription,
	AppFieldError,
	AppFieldLabel,
} from "#/client/shared/components/app-field";
import {
	AppPopoverContent,
	AppPopoverTrigger,
} from "#/client/shared/components/app-popover";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
import { AppToggleGroupItem } from "#/client/shared/components/app-toggle-group";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Calendar } from "#/client/shared/shadcn/components/ui/calendar";
import { Checkbox } from "#/client/shared/shadcn/components/ui/checkbox";
import {
	Field,
	FieldContent,
	FieldLabel,
} from "#/client/shared/shadcn/components/ui/field";
import { Popover } from "#/client/shared/shadcn/components/ui/popover";
import {
	Select,
	SelectGroup,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";
import { ToggleGroup } from "#/client/shared/shadcn/components/ui/toggle-group";
import { useBusinessClosuresForm } from "../hooks/use-business-closures-form";

export function BusinessClosuresFieldRange() {
	const {
		values,
		errors,
		yearlyPreview,
		isPending,
		isStartDateOpen,
		isEndDateOpen,
		frequencyOptions,
		timeItems,
		startDateLabel,
		endDateLabel,
		startCalendarDate,
		endCalendarDate,
		setIsStartDateOpen,
		setIsEndDateOpen,
		handleStartDateSelect,
		handleEndDateSelect,
		handleFrequencyChange,
		handleIsAllDayChange,
		handleStartTimeChange,
		handleEndTimeChange,
	} = useBusinessClosuresForm();

	return (
		<div className="flex flex-col gap-4">
			<Field className="flex-col items-stretch gap-2 sm:flex-row sm:items-start sm:gap-4">
				<AppFieldLabel className="sm:w-32 sm:shrink-0 sm:pt-2">
					ช่วงวันที่
				</AppFieldLabel>
				<FieldContent className="min-w-0 flex-1 gap-2">
					<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
						<Field className="gap-1">
							<AppFieldLabel
								htmlFor="closure-start-date"
								className="text-xs text-muted-foreground"
							>
								วันที่เริ่ม
							</AppFieldLabel>
							<Popover open={isStartDateOpen} onOpenChange={setIsStartDateOpen}>
								<AppPopoverTrigger
									id="closure-start-date"
									render={
										<Button
											type="button"
											variant="ghost"
											disabled={isPending}
											className="w-full justify-start font-normal tabular-nums"
										/>
									}
								>
									<CalendarIcon data-icon="inline-start" />
									<span>{startDateLabel}</span>
								</AppPopoverTrigger>
								<AppPopoverContent align="start" className="w-auto p-0">
									<Calendar
										mode="single"
										selected={startCalendarDate}
										defaultMonth={startCalendarDate}
										onSelect={handleStartDateSelect}
									/>
								</AppPopoverContent>
							</Popover>
							{errors.startDate && (
								<AppFieldError>{errors.startDate}</AppFieldError>
							)}
						</Field>

						<Field className="gap-1">
							<AppFieldLabel
								htmlFor="closure-end-date"
								className="text-xs text-muted-foreground"
							>
								ถึงวันที่
							</AppFieldLabel>
							<Popover open={isEndDateOpen} onOpenChange={setIsEndDateOpen}>
								<AppPopoverTrigger
									id="closure-end-date"
									render={
										<Button
											type="button"
											variant="ghost"
											disabled={isPending}
											className="w-full justify-start font-normal tabular-nums"
										/>
									}
								>
									<CalendarIcon data-icon="inline-start" />
									<span>{endDateLabel}</span>
								</AppPopoverTrigger>
								<AppPopoverContent align="start" className="w-auto p-0">
									<Calendar
										mode="single"
										selected={endCalendarDate}
										defaultMonth={endCalendarDate ?? startCalendarDate}
										onSelect={handleEndDateSelect}
									/>
								</AppPopoverContent>
							</Popover>
							{errors.endDate && (
								<AppFieldError>{errors.endDate}</AppFieldError>
							)}
						</Field>
					</div>
				</FieldContent>
			</Field>

			<Field className="flex-col items-stretch gap-2 sm:flex-row sm:items-start sm:gap-4">
				<AppFieldLabel className="sm:w-32 sm:shrink-0 sm:pt-2">
					ช่วงเวลา
				</AppFieldLabel>
				<FieldContent className="min-w-0 flex-1 gap-3">
					<Field orientation="horizontal">
						<Checkbox
							id="closure-is-all-day"
							checked={values.isAllDay}
							onCheckedChange={handleIsAllDayChange}
							disabled={isPending}
						/>
						<FieldContent className="gap-1">
							<FieldLabel
								htmlFor="closure-is-all-day"
								className="cursor-pointer text-sm leading-snug font-medium"
							>
								ปิดตลอดทั้งวัน (00:00–23:59 น.)
							</FieldLabel>
							<AppFieldDescription className="text-xs leading-relaxed">
								นำเครื่องหมายออกหากต้องการปิดเฉพาะบางช่วงเวลา เช่น 09:00–12:00 น.
							</AppFieldDescription>
						</FieldContent>
					</Field>

					{!values.isAllDay && (
						<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
							<Field className="gap-1">
								<AppFieldLabel
									htmlFor="closure-start-time"
									className="text-xs text-muted-foreground"
								>
									เวลาเริ่มปิด
								</AppFieldLabel>
								<Select
									items={timeItems}
									value={values.startTime}
									onValueChange={handleStartTimeChange}
									disabled={isPending}
								>
									<AppSelectTrigger id="closure-start-time" className="w-full">
										<SelectValue />
									</AppSelectTrigger>
									<AppSelectContent align="start" className="max-h-64">
										<SelectGroup>
											{timeItems.map((item) => (
												<SelectItem key={item.value} value={item.value}>
													{item.label}
												</SelectItem>
											))}
										</SelectGroup>
									</AppSelectContent>
								</Select>
								{errors.startTime && (
									<AppFieldError>{errors.startTime}</AppFieldError>
								)}
							</Field>

							<Field className="gap-1">
								<AppFieldLabel
									htmlFor="closure-end-time"
									className="text-xs text-muted-foreground"
								>
									เวลาสิ้นสุด
								</AppFieldLabel>
								<Select
									items={timeItems}
									value={values.endTime}
									onValueChange={handleEndTimeChange}
									disabled={isPending}
								>
									<AppSelectTrigger id="closure-end-time" className="w-full">
										<SelectValue />
									</AppSelectTrigger>
									<AppSelectContent align="start" className="max-h-64">
										<SelectGroup>
											{timeItems.map((item) => (
												<SelectItem key={item.value} value={item.value}>
													{item.label}
												</SelectItem>
											))}
										</SelectGroup>
									</AppSelectContent>
								</Select>
								{errors.endTime && (
									<AppFieldError>{errors.endTime}</AppFieldError>
								)}
							</Field>
						</div>
					)}
				</FieldContent>
			</Field>

			<Field className="flex-col items-stretch gap-2 sm:flex-row sm:items-start sm:gap-4">
				<AppFieldLabel className="sm:w-32 sm:shrink-0 sm:pt-2">
					รูปแบบวันหยุด
				</AppFieldLabel>
				<FieldContent className="min-w-0 flex-1 gap-2">
					<ToggleGroup
						multiple={false}
						value={[values.frequencyMode]}
						onValueChange={handleFrequencyChange}
						disabled={isPending}
					>
						{frequencyOptions.map((option) => (
							<AppToggleGroupItem key={option.value} value={option.value}>
								{option.label}
							</AppToggleGroupItem>
						))}
					</ToggleGroup>

					{yearlyPreview && (
						<AppAlert
							alertType="info"
							title="ตั้งค่าทำซ้ำอัตโนมัติทุกปี"
							description={yearlyPreview}
						/>
					)}
				</FieldContent>
			</Field>
		</div>
	);
}
