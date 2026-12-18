import type { ChangeEvent, FormEvent } from "react";
import { useCallback, useMemo, useState } from "react";
import { useUpdateClinicClosureMutation } from "#/client/caches/core/mutates/update-clinic-closure.mutate";
import type {
	ClinicClosureTypeDto,
	ClosureFrequencyModeDto,
	ClosureListFilterDto,
} from "#/shared/schemas/core/core-enums.schema";
import type { ClinicClosureDto } from "#/shared/schemas/core/core-responses.schema";
import { useClinicBusinessHoursContext } from "../contexts/clinic-business-hours.context";
import {
	calendarDateToIsoDate,
	clampEndDateToStartDate,
	describeYearlyPreview,
	filterAndSortClosures,
	mapClosureDtoToFormValues,
	mapClosureFormValuesToPayload,
	validateClosureFormValues,
} from "../helpers/clinic-business-hours.helper";
import type {
	ClosureFormFieldErrors,
	ClosureFormValues,
} from "../models/clinic-business-hours.model";
import {
	BUSINESS_HOUR_TIME_ITEMS,
	CLOSURE_FREQUENCY_OPTIONS,
	CLOSURE_LIST_FILTER_OPTIONS,
	CLOSURE_STATUS_LABELS,
	CLOSURE_TYPE_LABELS,
	CLOSURE_TYPE_OPTIONS,
} from "../models/clinic-business-hours.model";

function isClinicClosureType(value: string): value is ClinicClosureTypeDto {
	return (
		value === "PUBLIC_HOLIDAY" ||
		value === "ANNUAL_HOLIDAY" ||
		value === "MAINTENANCE" ||
		value === "EMERGENCY" ||
		value === "SPECIAL_CLOSURE"
	);
}

function isClosureListFilter(value: string): value is ClosureListFilterDto {
	return value === "ACTIVE_ONLY" || value === "ALL";
}

export function useBusinessClosuresList() {
	const {
		closures,
		editingClosureId,
		startEditingClosure,
		stopEditingClosure,
		closureFilter,
		setClosureFilter,
		requestCancelClosure,
	} = useClinicBusinessHoursContext();
	const updateClosureMutation = useUpdateClinicClosureMutation();

	const [editValues, setEditValues] = useState<ClosureFormValues | null>(null);
	const [editErrors, setEditErrors] = useState<ClosureFormFieldErrors>({});
	const [editSubmitError, setEditSubmitError] = useState<string | null>(null);
	const [isEditStartOpen, setIsEditStartOpen] = useState(false);
	const [isEditEndOpen, setIsEditEndOpen] = useState(false);

	const visibleClosures = useMemo(
		() => filterAndSortClosures(closures, closureFilter),
		[closures, closureFilter],
	);

	const activeCount = useMemo(
		() =>
			closures.filter(
				(item) => item.status === "ACTIVE" || item.status === "SCHEDULED",
			).length,
		[closures],
	);

	const editYearlyPreview = useMemo(
		() => (editValues ? describeYearlyPreview(editValues) : null),
		[editValues],
	);

	const clearEditFieldError = useCallback((field: keyof ClosureFormValues) => {
		setEditErrors((prev) => {
			if (!prev[field]) return prev;
			const next = { ...prev };
			delete next[field];
			return next;
		});
		setEditSubmitError(null);
	}, []);

	const handleFilterChange = useCallback(
		(nextValue: string) => {
			if (isClosureListFilter(nextValue)) {
				setClosureFilter(nextValue);
			}
		},
		[setClosureFilter],
	);

	const handleStartEditClosure = useCallback(
		(closure: ClinicClosureDto) => {
			setEditValues(mapClosureDtoToFormValues(closure));
			setEditErrors({});
			setEditSubmitError(null);
			setIsEditStartOpen(false);
			setIsEditEndOpen(false);
			startEditingClosure(closure.closureId);
		},
		[startEditingClosure],
	);

	const handleCancelEditClosure = useCallback(() => {
		setEditValues(null);
		setEditErrors({});
		setEditSubmitError(null);
		setIsEditStartOpen(false);
		setIsEditEndOpen(false);
		stopEditingClosure();
	}, [stopEditingClosure]);

	const handleEditTypeChange = useCallback(
		(value: string | null) => {
			if (!value || !isClinicClosureType(value)) return;
			setEditValues((prev) => (prev ? { ...prev, closureType: value } : prev));
			clearEditFieldError("closureType");
		},
		[clearEditFieldError],
	);

	const handleEditNameChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			const nextName = event.target.value;
			setEditValues((prev) =>
				prev ? { ...prev, closureName: nextName } : prev,
			);
			clearEditFieldError("closureName");
		},
		[clearEditFieldError],
	);

	const handleEditReasonChange = useCallback(
		(event: ChangeEvent<HTMLTextAreaElement>) => {
			const nextReason = event.target.value;
			setEditValues((prev) =>
				prev ? { ...prev, closureReason: nextReason } : prev,
			);
			clearEditFieldError("closureReason");
		},
		[clearEditFieldError],
	);

	const handleEditStartDateSelect = useCallback(
		(date: Date | undefined) => {
			if (!date) return;
			const iso = calendarDateToIsoDate(date);
			setEditValues((prev) =>
				prev
					? {
							...prev,
							startDate: iso,
							endDate: clampEndDateToStartDate(iso, prev.endDate),
						}
					: prev,
			);
			clearEditFieldError("startDate");
			clearEditFieldError("endDate");
			setIsEditStartOpen(false);
		},
		[clearEditFieldError],
	);

	const handleEditEndDateSelect = useCallback(
		(date: Date | undefined) => {
			if (!date) return;
			const iso = calendarDateToIsoDate(date);
			setEditValues((prev) => (prev ? { ...prev, endDate: iso } : prev));
			clearEditFieldError("endDate");
			setIsEditEndOpen(false);
		},
		[clearEditFieldError],
	);

	const handleEditFrequencyChange = useCallback(
		(nextValues: readonly string[]) => {
			const selected = nextValues[0];
			if (selected === "ONCE" || selected === "YEARLY") {
				setEditValues((prev) =>
					prev
						? { ...prev, frequencyMode: selected as ClosureFrequencyModeDto }
						: prev,
				);
				clearEditFieldError("endDate");
			}
		},
		[clearEditFieldError],
	);

	const handleEditAllDayChange = useCallback(
		(checked: boolean) => {
			setEditValues((prev) => (prev ? { ...prev, isAllDay: checked } : prev));
			clearEditFieldError("startTime");
			clearEditFieldError("endTime");
		},
		[clearEditFieldError],
	);

	const handleEditStartTimeChange = useCallback(
		(value: string | null) => {
			if (!value) return;
			setEditValues((prev) => (prev ? { ...prev, startTime: value } : prev));
			clearEditFieldError("startTime");
			clearEditFieldError("endTime");
		},
		[clearEditFieldError],
	);

	const handleEditEndTimeChange = useCallback(
		(value: string | null) => {
			if (!value) return;
			setEditValues((prev) => (prev ? { ...prev, endTime: value } : prev));
			clearEditFieldError("endTime");
		},
		[clearEditFieldError],
	);

	const handleSaveEditClosure = useCallback(
		async (event: FormEvent<HTMLFormElement>, closureId: number) => {
			event.preventDefault();
			event.stopPropagation();
			if (!editValues) return;

			const validation = validateClosureFormValues(editValues);
			if (!validation.isValid) {
				setEditErrors(validation.errors);
				return;
			}

			setEditErrors({});
			setEditSubmitError(null);
			try {
				const payload = mapClosureFormValuesToPayload(editValues);
				await updateClosureMutation.mutateAsync({
					closureId,
					...payload,
				});
				setEditValues(null);
				stopEditingClosure();
			} catch (error) {
				setEditSubmitError(
					error instanceof Error ? error.message : "ไม่สามารถบันทึกการแก้ไขวันหยุดได้",
				);
			}
		},
		[editValues, stopEditingClosure, updateClosureMutation],
	);

	return {
		visibleClosures,
		totalClosuresCount: closures.length,
		activeCount,
		closureFilter,
		editingClosureId,
		editValues,
		editErrors,
		editSubmitError,
		editYearlyPreview,
		isEditStartOpen,
		isEditEndOpen,
		isUpdatePending: updateClosureMutation.isPending,
		filterOptions: CLOSURE_LIST_FILTER_OPTIONS,
		typeOptions: CLOSURE_TYPE_OPTIONS,
		typeLabels: CLOSURE_TYPE_LABELS,
		statusLabels: CLOSURE_STATUS_LABELS,
		frequencyOptions: CLOSURE_FREQUENCY_OPTIONS,
		timeItems: BUSINESS_HOUR_TIME_ITEMS,
		setIsEditStartOpen,
		setIsEditEndOpen,
		handleFilterChange,
		handleStartEditClosure,
		handleCancelEditClosure,
		handleEditTypeChange,
		handleEditNameChange,
		handleEditReasonChange,
		handleEditStartDateSelect,
		handleEditEndDateSelect,
		handleEditFrequencyChange,
		handleEditAllDayChange,
		handleEditStartTimeChange,
		handleEditEndTimeChange,
		handleSaveEditClosure,
		handleRequestCancelClosure: requestCancelClosure,
	};
}
