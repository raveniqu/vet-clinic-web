import { usePetWeightRecord } from "#/client/features/pets/hooks/use-pet-weight-record";
import { AppCalendar } from "#/client/shared/components/app-calendar";

import { AppFieldError } from "#/client/shared/components/app-field";
import {
	AppInputGroup,
	AppInputGroupInput,
} from "#/client/shared/components/app-input-group";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Field,
	FieldGroup,
	FieldLabel,
} from "#/client/shared/shadcn/components/ui/field";
import {
	InputGroupAddon,
	InputGroupText,
} from "#/client/shared/shadcn/components/ui/input-group";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "#/client/shared/shadcn/components/ui/popover";
import { cn } from "cn";
import { CalendarIcon } from "lucide-react";

export function PetWeightRecordForm() {
	const {
		weight,
		weightError,
		recordedAt,
		recordedAtError,
		selectedDate,
		formattedDateLabel,
		calendarStartMonth,
		calendarEndMonth,
		disabledFutureDays,
		defaultMonth,
		isCalendarOpen,
		setIsCalendarOpen,
		handleWeightChange,
		handleDateSelect,
		handleSubmit,
	} = usePetWeightRecord();
    return (
        
				<form onSubmit={handleSubmit} noValidate>
					<FieldGroup className="flex flex-col gap-3 sm:flex-row sm:items-start">
						<Field data-invalid={Boolean(weightError)} className="flex-1">
							<FieldLabel htmlFor="pet-weight-value" className="sr-only">
								น้ำหนักตัว (กิโลกรัม)
							</FieldLabel>
							<AppInputGroup>
								<AppInputGroupInput
									id="pet-weight-value"
									type="number"
									inputMode="decimal"
									step="0.01"
									min="0.01"
									max="500"
									placeholder="น้ำหนักตัว"
									value={weight}
									onChange={handleWeightChange}
									aria-invalid={Boolean(weightError)}
								/>
								<InputGroupAddon align="inline-end">
									<InputGroupText className="text-xs">กก.</InputGroupText>
								</InputGroupAddon>
							</AppInputGroup>
							{weightError ? (
								<AppFieldError>{weightError}</AppFieldError>
							) : null}
						</Field>

						<Field data-invalid={Boolean(recordedAtError)} className="flex-1">
							<FieldLabel htmlFor="pet-weight-recorded-at" className="sr-only">
								วันที่บันทึก
							</FieldLabel>
							<Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
								<PopoverTrigger
									id="pet-weight-recorded-at"
									render={
										<Button
											type="button"
											variant="ghost"
											aria-invalid={Boolean(recordedAtError)}
											className={cn(
												"w-full justify-start border-0 bg-transparent px-3 text-left font-normal shadow-[inset_0_2px_3px_-1px_rgba(0,0,0,0.1),0_2px_3px_0_rgba(0,0,0,0.1)] dark:ring dark:ring-border",
												!recordedAt && "text-muted-foreground",
											)}
										/>
									}
								>
									<CalendarIcon
										data-icon="inline-start"
										className="text-muted-foreground"
										aria-hidden="true"
									/>
									{formattedDateLabel || (
										<span className="text-muted-foreground">เลือกวันที่บันทึก</span>
									)}
								</PopoverTrigger>
								<PopoverContent
									className="w-auto bg-transparent p-0 backdrop-blur-md"
									align="start"
								>
									<AppCalendar
										mode="single"
										captionLayout="dropdown"
										selected={selectedDate}
										onSelect={handleDateSelect}
										startMonth={calendarStartMonth}
										endMonth={calendarEndMonth}
										defaultMonth={defaultMonth}
										disabled={disabledFutureDays}
									/>
								</PopoverContent>
							</Popover>
							{recordedAtError ? (
								<AppFieldError>{recordedAtError}</AppFieldError>
							) : null}
						</Field>

						<Button type="submit" className="w-full sm:w-auto">
							บันทึก
						</Button>
					</FieldGroup>
				</form>
    )
}