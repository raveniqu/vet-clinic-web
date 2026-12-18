import type { ChangeEvent } from "react";
import { useCallback, useMemo, useState } from "react";
import {
	formatDateToIsoDate,
	parseIsoDateToUtcNoon,
} from "#/client/shared/helpers/bangkok-time.helper";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import {
	useFormErrors,
	useFormValues,
} from "#/client/shared/hooks/use-multi-step-form";
import { useClinicServicesCreateFormContext } from "../contexts/clinic-services-create-form.context";
import { sanitizeDecimalInput } from "../helpers/clinic-services.helper";

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const PRICE_STEP_KEYS = [
	"initialUnitPrice",
	"effectiveFromDate",
	"hasEffectiveEnd",
	"effectiveToDate",
	"initialPriceReason",
] as const;

export function useClinicServicesFieldPrice() {
	const { form, isSubmitting, setFieldValue } =
		useClinicServicesCreateFormContext();
	const values = useFormValues(form, PRICE_STEP_KEYS);
	const errors = useFormErrors(form, PRICE_STEP_KEYS);

	const [isFromPopoverOpen, setIsFromPopoverOpen] = useState(false);
	const [isToPopoverOpen, setIsToPopoverOpen] = useState(false);

	const selectedFromDateObj = useMemo(
		() =>
			ISO_DATE_PATTERN.test(values.effectiveFromDate)
				? parseIsoDateToUtcNoon(values.effectiveFromDate)
				: undefined,
		[values.effectiveFromDate],
	);

	const formattedFromDateLabel = useMemo(
		() =>
			ISO_DATE_PATTERN.test(values.effectiveFromDate)
				? formatThaiShortDate(values.effectiveFromDate, "")
				: "",
		[values.effectiveFromDate],
	);

	const selectedToDateObj = useMemo(
		() =>
			ISO_DATE_PATTERN.test(values.effectiveToDate)
				? parseIsoDateToUtcNoon(values.effectiveToDate)
				: undefined,
		[values.effectiveToDate],
	);

	const formattedToDateLabel = useMemo(
		() =>
			ISO_DATE_PATTERN.test(values.effectiveToDate)
				? formatThaiShortDate(values.effectiveToDate, "")
				: "",
		[values.effectiveToDate],
	);

	const handleUnitPriceChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setFieldValue(
				"initialUnitPrice",
				sanitizeDecimalInput(event.target.value),
			);
		},
		[setFieldValue],
	);

	const handleEffectiveFromSelect = useCallback(
		(date: Date | undefined) => {
			if (!date) {
				setIsFromPopoverOpen(false);
				return;
			}
			setFieldValue("effectiveFromDate", formatDateToIsoDate(date));
			setIsFromPopoverOpen(false);
		},
		[setFieldValue],
	);

	const handleHasEffectiveEndChange = useCallback(
		(checked: boolean) => {
			setFieldValue("hasEffectiveEnd", checked);
			if (!checked) {
				setFieldValue("effectiveToDate", "");
				setIsToPopoverOpen(false);
			}
		},
		[setFieldValue],
	);

	const handleEffectiveToSelect = useCallback(
		(date: Date | undefined) => {
			if (!date) {
				setIsToPopoverOpen(false);
				return;
			}
			setFieldValue("effectiveToDate", formatDateToIsoDate(date));
			setIsToPopoverOpen(false);
		},
		[setFieldValue],
	);

	const handlePriceReasonChange = useCallback(
		(event: ChangeEvent<HTMLTextAreaElement>) => {
			setFieldValue("initialPriceReason", event.target.value);
		},
		[setFieldValue],
	);

	return {
		values,
		errors,
		isSubmitting,
		isFromPopoverOpen,
		setIsFromPopoverOpen,
		isToPopoverOpen,
		setIsToPopoverOpen,
		selectedFromDateObj,
		formattedFromDateLabel,
		selectedToDateObj,
		formattedToDateLabel,
		handleUnitPriceChange,
		handleEffectiveFromSelect,
		handleHasEffectiveEndChange,
		handleEffectiveToSelect,
		handlePriceReasonChange,
	};
}
