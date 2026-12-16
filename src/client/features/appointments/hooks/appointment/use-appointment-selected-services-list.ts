import { useCallback, useMemo, useState } from "react";
import { useAppointmentSelectedServicesContext } from "#/client/features/appointments/contexts/appointment/appointment-selected-services.context";

export const SERVICE_DURATION_PRESETS = [15, 30, 45, 60, 90, 120] as const;
export const SERVICE_DURATION_MIN_MINUTES = 5;
export const SERVICE_DURATION_MAX_MINUTES = 480;
export const SERVICE_NOTES_MAX_LENGTH = 500;

export function useAppointmentSelectedServicesList() {
	const {
		items,
		totalDurationMinutes,
		isDisabled = false,
		headerAction = null,
		durationExceedsSlotNotice = null,
		onUpdateService,
		onRemoveService,
	} = useAppointmentSelectedServicesContext();

	const [editingServiceId, setEditingServiceId] = useState<number | null>(null);
	const [draftDurationText, setDraftDurationText] = useState("");
	const [draftNotes, setDraftNotes] = useState("");
	const [durationError, setDurationError] = useState<string | null>(null);
	const [notesError, setNotesError] = useState<string | null>(null);

	const editingItem = useMemo(
		() =>
			editingServiceId !== null
				? (items.find((item) => item.serviceCatalogId === editingServiceId) ??
					null)
				: null,
		[editingServiceId, items],
	);

	const presetOptions = useMemo(
		() =>
			SERVICE_DURATION_PRESETS.map((minutes) => ({
				value: String(minutes),
				label: `${minutes} น.`,
			})),
		[],
	);

	const activePresetValue = useMemo(() => {
		const trimmed = draftDurationText.trim();
		return SERVICE_DURATION_PRESETS.some((mins) => String(mins) === trimmed)
			? trimmed
			: null;
	}, [draftDurationText]);

	const handlePopoverOpenChange = useCallback(
		(serviceCatalogId: number, nextOpen: boolean) => {
			if (!nextOpen) {
				setEditingServiceId(null);
				setDurationError(null);
				setNotesError(null);
				return;
			}
			if (isDisabled) return;

			const target = items.find(
				(item) => item.serviceCatalogId === serviceCatalogId,
			);
			if (!target) return;

			setEditingServiceId(serviceCatalogId);
			setDraftDurationText(String(target.durationMinutes));
			setDraftNotes(target.notes);
			setDurationError(null);
			setNotesError(null);
		},
		[isDisabled, items],
	);

	const handleDraftDurationChange = useCallback((nextText: string) => {
		setDraftDurationText(nextText);
		setDurationError(null);
	}, []);

	const handlePresetChange = useCallback((nextValues: readonly unknown[]) => {
		const selected = nextValues[0];
		if (typeof selected === "string" && selected.trim().length > 0) {
			setDraftDurationText(selected);
			setDurationError(null);
		}
	}, []);

	const handleDraftNotesChange = useCallback((nextText: string) => {
		setDraftNotes(nextText);
		if (nextText.length <= SERVICE_NOTES_MAX_LENGTH) {
			setNotesError(null);
		} else {
			setNotesError(
				`หมายเหตุรายบริการต้องไม่เกิน ${SERVICE_NOTES_MAX_LENGTH} ตัวอักษร`,
			);
		}
	}, []);

	const handleResetDraftToDefault = useCallback(() => {
		if (!editingItem) return;
		setDraftDurationText(String(editingItem.defaultDurationMinutes));
		setDraftNotes("");
		setDurationError(null);
		setNotesError(null);
	}, [editingItem]);

	const handleClosePopover = useCallback(() => {
		setEditingServiceId(null);
		setDurationError(null);
		setNotesError(null);
	}, []);

	const handleApplyDraft = useCallback(() => {
		if (editingServiceId === null) return;

		const parsedDuration = Number(draftDurationText.trim());
		let hasError = false;

		if (
			!draftDurationText.trim() ||
			!Number.isFinite(parsedDuration) ||
			!Number.isInteger(parsedDuration) ||
			parsedDuration < SERVICE_DURATION_MIN_MINUTES ||
			parsedDuration > SERVICE_DURATION_MAX_MINUTES
		) {
			setDurationError(
				`กรุณาระบุจำนวนเต็มระหว่าง ${SERVICE_DURATION_MIN_MINUTES} ถึง ${SERVICE_DURATION_MAX_MINUTES} นาที`,
			);
			hasError = true;
		}

		if (draftNotes.length > SERVICE_NOTES_MAX_LENGTH) {
			setNotesError(
				`หมายเหตุรายบริการต้องไม่เกิน ${SERVICE_NOTES_MAX_LENGTH} ตัวอักษร`,
			);
			hasError = true;
		}

		if (hasError) return;

		onUpdateService(editingServiceId, {
			durationMinutes: parsedDuration,
			notes: draftNotes,
		});
		setEditingServiceId(null);
		setDurationError(null);
		setNotesError(null);
	}, [draftDurationText, draftNotes, editingServiceId, onUpdateService]);

	const handleRemoveItem = useCallback(
		(serviceCatalogId: number) => {
			if (editingServiceId === serviceCatalogId) {
				setEditingServiceId(null);
			}
			onRemoveService(serviceCatalogId);
		},
		[editingServiceId, onRemoveService],
	);

	return {
		items,
		totalDurationMinutes,
		isDisabled,
		headerAction,
		durationExceedsSlotNotice,
		editingServiceId,
		editingItem,
		presetOptions,
		activePresetValue,
		draftDurationText,
		draftNotes,
		draftNotesLength: draftNotes.length,
		isNotesOverLimit: draftNotes.length > SERVICE_NOTES_MAX_LENGTH,
		durationError,
		notesError,
		handlePopoverOpenChange,
		handleDraftDurationChange,
		handlePresetChange,
		handleDraftNotesChange,
		handleResetDraftToDefault,
		handleClosePopover,
		handleApplyDraft,
		handleRemoveItem,
	};
}
