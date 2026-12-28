import { useCallback, useMemo, useState } from "react";
import { useUpdateClinicBusinessHoursMutation } from "#/client/caches/core/mutates/update-clinic-business-hours.mutate";
import { getUserFriendlyErrorMessage } from "#/client/shared/helpers/rpc-error";
import { updateClinicBusinessHoursInputSchema } from "#/shared/schemas/core/core-inputs.schema";
import type { ClinicBusinessHourDto } from "#/shared/schemas/core/core-responses.schema";
import { useClinicBusinessHoursContext } from "../contexts/clinic-business-hours.context";
import { sortBusinessHoursForDisplay } from "../helpers/clinic-business-hours.helper";
import {
	BUSINESS_HOUR_TIME_ITEMS,
	WEEKDAY_THAI_LABELS,
} from "../models/clinic-business-hours.model";

interface BusinessHourRowDraft {
	readonly openTime: string;
	readonly closeTime: string;
	readonly isOpen: boolean;
}

export function useBusinessHoursTable() {
	const { businessHours, editingDayOfWeek, startEditingDay, stopEditingDay } =
		useClinicBusinessHoursContext();
	const updateMutation = useUpdateClinicBusinessHoursMutation();

	const [draft, setDraft] = useState<BusinessHourRowDraft | null>(null);
	const [validationError, setValidationError] = useState<string | null>(null);

	const rows = useMemo(
		() => sortBusinessHoursForDisplay(businessHours),
		[businessHours],
	);

	const handleStartEdit = useCallback(
		(row: ClinicBusinessHourDto) => {
			setDraft({
				openTime: row.openTime,
				closeTime: row.closeTime,
				isOpen: row.isOpen,
			});
			setValidationError(null);
			startEditingDay(row.dayOfWeek);
		},
		[startEditingDay],
	);

	const handleCancelEdit = useCallback(() => {
		setDraft(null);
		setValidationError(null);
		stopEditingDay();
	}, [stopEditingDay]);

	const handleDraftOpenTimeChange = useCallback((value: string | null) => {
		if (!value) return;
		setDraft((prev) => (prev ? { ...prev, openTime: value } : prev));
		setValidationError(null);
	}, []);

	const handleDraftCloseTimeChange = useCallback((value: string | null) => {
		if (!value) return;
		setDraft((prev) => (prev ? { ...prev, closeTime: value } : prev));
		setValidationError(null);
	}, []);

	const handleToggleDraftFlag = useCallback(() => {
		setDraft((prev) => (prev ? { ...prev, isOpen: !prev.isOpen } : prev));
		setValidationError(null);
	}, []);

	const handleSaveEdit = useCallback(
		async (row: ClinicBusinessHourDto) => {
			if (!draft) return;

			const parsed = updateClinicBusinessHoursInputSchema.safeParse({
				businessHours: [
					{
						businessHourId: row.businessHourId,
						openTime: draft.isOpen ? draft.openTime : row.openTime,
						closeTime: draft.isOpen ? draft.closeTime : row.closeTime,
						isOpen: draft.isOpen,
					},
				],
			});

			if (!parsed.success) {
				setValidationError(
					parsed.error.issues[0]?.message ?? "เวลาเปิด-ปิดทำการไม่ถูกต้อง",
				);
				return;
			}

			setValidationError(null);
			try {
				await updateMutation.mutateAsync(parsed.data);
				setDraft(null);
				stopEditingDay();
			} catch (error) {
				setValidationError(getUserFriendlyErrorMessage(error));
			}
		},
		[draft, stopEditingDay, updateMutation],
	);

	return {
		rows,
		editingDayOfWeek,
		draft,
		validationError,
		isPending: updateMutation.isPending,
		timeItems: BUSINESS_HOUR_TIME_ITEMS,
		weekdayLabels: WEEKDAY_THAI_LABELS,
		handleStartEdit,
		handleCancelEdit,
		handleDraftOpenTimeChange,
		handleDraftCloseTimeChange,
		handleToggleDraftFlag,
		handleSaveEdit,
	};
}
