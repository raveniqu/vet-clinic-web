import type { ChangeEvent } from "react";
import { useCallback, useMemo, useState } from "react";
import { useFormValues } from "#/client/shared/hooks/use-multi-step-form";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";
import { usePetFormContext } from "../contexts/pet-form.context";
import {
	calculateEstimatedDob,
	extractAgeYearsMonths,
} from "../helpers/pet-age.helper";

const PET_APPROX_AGE_KEYS = ["dateOfBirth"] as const;

export function usePetEstimatedAgePopover() {
	const isMobile = useIsMobile();
	const { form, setMultipleFields } = usePetFormContext();
	const values = useFormValues(form, PET_APPROX_AGE_KEYS);

	const [isApproxOpen, setIsApproxOpen] = useState(false);
	const [tempYears, setTempYears] = useState(0);
	const [tempMonths, setTempMonths] = useState(0);

	const tempEstimatedDob = useMemo(
		() => calculateEstimatedDob(tempYears, tempMonths),
		[tempYears, tempMonths],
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

	const handleCancelApprox = useCallback(() => {
		setIsApproxOpen(false);
	}, []);

	return {
		isMobile,
		isApproxOpen,
		tempYears,
		tempMonths,
		tempEstimatedDob,
		handleOpenApproxChange,
		handleTempYearsChange,
		handleTempMonthsChange,
		handleApplyApproxAge,
		handleCancelApprox,
	};
}
