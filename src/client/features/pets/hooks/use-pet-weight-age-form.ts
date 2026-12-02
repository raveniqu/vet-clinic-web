import type { ChangeEvent } from "react";
import { useCallback, useMemo, useRef, useState } from "react";
import { formatPetAge } from "#/client/shared/helpers/formatters";
import {
	useFormErrors,
	useFormValues,
} from "#/client/shared/hooks/use-wizard-form";
import { usePetFormContext } from "../contexts/pet-form.context";

const PET_WEIGHT_AGE_KEYS = [
	"weight",
	"dateOfBirth",
	"birthDateIsEstimated",
] as const;

const PET_WEIGHT_AGE_ERROR_KEYS = ["weight", "dateOfBirth"] as const;

function calculateEstimatedDob(years: number, months: number): string {
	const now = new Date();
	let targetYear = now.getFullYear() - years;
	let targetMonth = now.getMonth() - months;

	while (targetMonth < 0) {
		targetYear -= 1;
		targetMonth += 12;
	}

	const yStr = String(targetYear);
	const mStr = String(targetMonth + 1).padStart(2, "0");
	return `${yStr}-${mStr}-01`;
}

function parseLocalCalendarDate(isoDate: string): Date | undefined {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
	if (!match) return undefined;
	const parsed = new Date(
		Number(match[1]),
		Number(match[2]) - 1,
		Number(match[3]),
	);
	return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

function extractAgeYearsMonths(isoDate: string): {
	years: number;
	months: number;
} {
	const parsed = parseLocalCalendarDate(isoDate);
	if (!parsed) return { years: 0, months: 0 };

	const now = new Date();
	let years = now.getFullYear() - parsed.getFullYear();
	let months = now.getMonth() - parsed.getMonth();

	if (now.getDate() < parsed.getDate()) {
		months -= 1;
	}
	if (months < 0) {
		years -= 1;
		months += 12;
	}
	if (years < 0) return { years: 0, months: 0 };

	return {
		years: Math.min(50, years),
		months: Math.max(0, Math.min(11, months)),
	};
}

export function usePetWeightAgeForm() {
	const { form, isEdit, setFieldValue, setMultipleFields } =
		usePetFormContext();
	const values = useFormValues(form, PET_WEIGHT_AGE_KEYS);
	const stepErrors = useFormErrors(form, PET_WEIGHT_AGE_ERROR_KEYS);

	const dobTriggerRef = useRef<HTMLButtonElement | null>(null);
	const [isCalendarOpen, setIsCalendarOpen] = useState(false);
	const [isApproxOpen, setIsApproxOpen] = useState(false);
	const [tempYears, setTempYears] = useState(0);
	const [tempMonths, setTempMonths] = useState(0);

	const tempEstimatedDob = useMemo(
		() => calculateEstimatedDob(tempYears, tempMonths),
		[tempYears, tempMonths],
	);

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

	const handleOpenApproxChange = useCallback(
		(open: boolean) => {
			if (open) {
				const initialAge = values.dateOfBirth
					? extractAgeYearsMonths(values.dateOfBirth)
					: { years: 0, months: 0 };
				setTempYears(initialAge.years);
				setTempMonths(initialAge.months);
			}
			setIsApproxOpen(open);
		},
		[values.dateOfBirth],
	);

	const handleTempYearsChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			const years = Math.max(
				0,
				Math.min(50, Number.parseInt(event.target.value, 10) || 0),
			);
			setTempYears(years);
		},
		[],
	);

	const handleTempMonthsChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			const months = Math.max(
				0,
				Math.min(11, Number.parseInt(event.target.value, 10) || 0),
			);
			setTempMonths(months);
		},
		[],
	);

	const handleApplyApproxAge = useCallback(() => {
		const calculatedDate = calculateEstimatedDob(tempYears, tempMonths);
		setMultipleFields({
			birthDateIsEstimated: true,
			dateOfBirth: calculatedDate,
		});
		setIsApproxOpen(false);
	}, [tempYears, tempMonths, setMultipleFields]);

	const handleClearDob = useCallback(() => {
		setMultipleFields({
			birthDateIsEstimated: false,
			dateOfBirth: "",
		});
		setTempYears(0);
		setTempMonths(0);
		setIsApproxOpen(false);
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
		isApproxOpen,
		handleOpenApproxChange,
		tempYears,
		tempMonths,
		tempEstimatedDob,
		handleTempYearsChange,
		handleTempMonthsChange,
		handleApplyApproxAge,
		handleClearDob,
	};
}
