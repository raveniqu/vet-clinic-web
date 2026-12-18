import { useMemo } from "react";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import { useBusinessClosuresFormContext } from "../contexts/business-closures-form.context";
import { isoDateToCalendarDate } from "../helpers/clinic-business-hours.helper";
import {
	BUSINESS_HOUR_TIME_ITEMS,
	CLOSURE_FREQUENCY_OPTIONS,
	CLOSURE_TYPE_OPTIONS,
} from "../models/clinic-business-hours.model";

export function useBusinessClosuresForm() {
	const context = useBusinessClosuresFormContext();

	const startDateLabel = useMemo(
		() => formatThaiShortDate(context.values.startDate, "เลือกวันที่"),
		[context.values.startDate],
	);
	const endDateLabel = useMemo(
		() => formatThaiShortDate(context.values.endDate, "เลือกวันที่"),
		[context.values.endDate],
	);
	const startCalendarDate = useMemo(
		() => isoDateToCalendarDate(context.values.startDate),
		[context.values.startDate],
	);
	const endCalendarDate = useMemo(
		() => isoDateToCalendarDate(context.values.endDate),
		[context.values.endDate],
	);

	return {
		...context,
		typeOptions: CLOSURE_TYPE_OPTIONS,
		frequencyOptions: CLOSURE_FREQUENCY_OPTIONS,
		timeItems: BUSINESS_HOUR_TIME_ITEMS,
		startDateLabel,
		endDateLabel,
		startCalendarDate,
		endCalendarDate,
	};
}
