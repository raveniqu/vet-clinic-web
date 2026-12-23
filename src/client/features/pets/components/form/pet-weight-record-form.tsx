import { Loader2 } from "lucide-react";
import { usePetWeightRecord } from "#/client/features/pets/hooks/use-pet-weight-record";
import { AppDatePicker } from "#/client/shared/components/app-date-picker";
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
import { PET_MAX_WEIGHT_KG } from "#/shared/schemas/pets/pet-enums.schema";

export function PetWeightRecordForm() {
	const {
		weight,
		weightError,
		recordedAtError,
		selectedDate,
		formattedDateLabel,
		calendarStartMonth,
		calendarEndMonth,
		disabledFutureDays,
		defaultMonth,
		isCalendarOpen,
		setIsCalendarOpen,
		isSubmitting,
		handleWeightChange,
		handleDateSelect,
		handleSubmit,
	} = usePetWeightRecord();
	return (
		<form onSubmit={handleSubmit} noValidate>
			<FieldGroup className="flex flex-col gap-2 sm:flex-row sm:items-start">
				<Field data-invalid={Boolean(weightError)} className="flex-1 gap-2">
					<FieldLabel htmlFor="pet-weight-value" className="sr-only">
						น้ำหนักตัว (กิโลกรัม)
					</FieldLabel>
					<AppInputGroup>
						<AppInputGroupInput
							id="pet-weight-value"
							type="number"
							inputMode="decimal"
							step="0.001"
							min="0.001"
							max={PET_MAX_WEIGHT_KG}
							placeholder="น้ำหนักตัว"
							value={weight}
							onChange={handleWeightChange}
							aria-invalid={Boolean(weightError)}
						/>
						<InputGroupAddon align="inline-end">
							<InputGroupText>กก.</InputGroupText>
						</InputGroupAddon>
					</AppInputGroup>
					{weightError ? <AppFieldError>{weightError}</AppFieldError> : null}
				</Field>

				<Field data-invalid={Boolean(recordedAtError)} className="flex-1 gap-2">
					<FieldLabel htmlFor="pet-weight-recorded-at" className="sr-only">
						วันที่บันทึก
					</FieldLabel>
					<AppDatePicker
						id="pet-weight-recorded-at"
						open={isCalendarOpen}
						onOpenChange={setIsCalendarOpen}
						valueLabel={formattedDateLabel || undefined}
						placeholder="เลือกวันที่บันทึก"
						captionLayout="dropdown"
						selected={selectedDate}
						onSelect={handleDateSelect}
						startMonth={calendarStartMonth}
						endMonth={calendarEndMonth}
						defaultMonth={defaultMonth}
						disabledDates={disabledFutureDays}
						invalid={Boolean(recordedAtError)}
					/>
					{recordedAtError ? (
						<AppFieldError>{recordedAtError}</AppFieldError>
					) : null}
				</Field>

				<Button
					type="submit"
					disabled={isSubmitting}
					className="w-full sm:w-auto"
				>
					{isSubmitting ? (
						<>
							<Loader2
								data-icon="inline-start"
								className="animate-spin"
								aria-hidden="true"
							/>
							<span>กำลังบันทึก...</span>
						</>
					) : (
						"บันทึก"
					)}
				</Button>
			</FieldGroup>
		</form>
	);
}
