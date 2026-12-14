import type { ChangeEvent } from "react";
import { useCallback, useMemo, useRef, useState } from "react";
import { formatPetAge } from "#/client/shared/helpers/formatters";
import {
	useFormErrors,
	useFormValues,
} from "#/client/shared/hooks/use-multi-step-form";
import { usePetFormContext } from "../contexts/pet-form.context";
import { parseIsoCalendarDate as parseLocalCalendarDate } from "../helpers/pet-age.helper";

const PET_WEIGHT_AGE_KEYS = [
	"weight",
	"dateOfBirth",
	"birthDateIsEstimated",
] as const;

const PET_WEIGHT_AGE_ERROR_KEYS = ["weight", "dateOfBirth"] as const;

export function usePetWeightAgeForm() {
	const { form, isEdit, setFieldValue, setMultipleFields } =
		usePetFormContext();
	const values = useFormValues(form, PET_WEIGHT_AGE_KEYS);
	const stepErrors = useFormErrors(form, PET_WEIGHT_AGE_ERROR_KEYS);

	const dobTriggerRef = useRef<HTMLButtonElement | null>(null);
	const [isCalendarOpen, setIsCalendarOpen] = useState(false);

	const estimatedAgeLabel = useMemo(
		() =>
			values.dateOfBirth && values.birthDateIsEstimated
				? formatPetAge(values.dateOfBirth, true, "")
				: "",
		[values.dateOfBirth, values.birthDateIsEstimated],
	);

	const selectedDobDate = useMemo(
		() =>
			values.dateOfBirth
				? parseLocalCalendarDate(values.dateOfBirth)
				: undefined,
		[values.dateOfBirth],
	);

	const calendarStartMonth = useMemo(
		() => new Date(new Date().getFullYear() - 50, 0),
		[],
	);
	const calendarEndMonth = useMemo(() => new Date(), []);
	const defaultDobMonth = useMemo(
		() => selectedDobDate ?? new Date(),
		[selectedDobDate],
	);

	const handleClearDob = useCallback(() => {
		setMultipleFields({
			birthDateIsEstimated: false,
			dateOfBirth: "",
		});
		setIsCalendarOpen(false);
		requestAnimationFrame(() => {
			dobTriggerRef.current?.focus();
		});
	}, [setMultipleFields]);

	const handleDateSelect = useCallback(
		(date: Date | undefined) => {
			if (date) {
				const year = date.getFullYear();
				const month = String(date.getMonth() + 1).padStart(2, "0");
				const day = String(date.getDate()).padStart(2, "0");
				setMultipleFields({
					dateOfBirth: `${year}-${month}-${day}`,
					birthDateIsEstimated: false,
				});
				setIsCalendarOpen(false);
				return;
			}
			handleClearDob();
		},
		[handleClearDob, setMultipleFields],
	);

	const handleWeightChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			if (isEdit) return;
			setFieldValue("weight", event.target.value);
		},
		[isEdit, setFieldValue],
	);

	return {
		isEdit,
		weight: values.weight,
		weightError: stepErrors.weight,
		handleWeightChange,
		dateOfBirth: values.dateOfBirth,
		birthDateIsEstimated: values.birthDateIsEstimated,
		estimatedAgeLabel,
		dateOfBirthError: stepErrors.dateOfBirth,
		dobTriggerRef,
		selectedDobDate,
		calendarStartMonth,
		calendarEndMonth,
		defaultDobMonth,
		isCalendarOpen,
		setIsCalendarOpen,
		handleDateSelect,
		handleClearDob,
	};
}
