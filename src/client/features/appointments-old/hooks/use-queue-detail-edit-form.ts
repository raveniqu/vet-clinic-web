import { useCallback, useMemo } from "react";
import { useQueueDetailContext } from "#/client/features/appointments-old/contexts/queue-detail.context";
import { VISIT_REASON_PRESETS } from "#/client/features/appointments-old/models/queue.model";

export function useQueueDetailEditForm() {
	const {
		entry,
		vetWorkloads,
		priorityLevel,
		setPriorityLevel,
		veterinarianId,
		setVeterinarianId,
		visitReason,
		setVisitReason,
		notes,
		setNotes,
		reasonError,
		reasonTextareaRef,
		handleSaveDetails,
	} = useQueueDetailContext();

	const isInService = entry?.queueStatus === "IN_SERVICE";

	const vetSelectItems = useMemo(() => {
		const baseItems = vetWorkloads.map((vet) => ({
			value: String(vet.veterinarianId),
			label: `${vet.fullName} — ${vet.workloadSummary}`,
			disabled: false,
		}));

		if (isInService) {
			return baseItems;
		}

		return [
			{
				value: "UNASSIGNED",
				label: "ยังไม่ระบุหมอ (จัดสรรหน้างาน)",
				disabled: false,
			},
			...baseItems,
		];
	}, [isInService, vetWorkloads]);

	const showActiveVetChangeWarning = useMemo(() => {
		if (entry?.queueStatus !== "IN_SERVICE") return false;
		const originalVetValue =
			entry.veterinarianId === null
				? "UNASSIGNED"
				: String(entry.veterinarianId);
		return veterinarianId !== originalVetValue;
	}, [entry, veterinarianId]);

	const handlePriorityChange = useCallback(
		(values: string[]) => {
			const next = values[0];
			if (next === "NORMAL" || next === "URGENT" || next === "EMERGENCY") {
				setPriorityLevel(next);
			}
		},
		[setPriorityLevel],
	);

	const applyReasonPreset = useCallback(
		(preset: string) => {
			setVisitReason(preset);
			reasonTextareaRef.current?.focus();
		},
		[reasonTextareaRef, setVisitReason],
	);

	return {
		hasEntry: entry !== null,
		linkedEncounterNumber: entry?.linkedEncounter?.encounterNumber ?? null,
		priorityLevel,
		handlePriorityChange,
		veterinarianId,
		setVeterinarianId: (value: string | null) => {
			if (value !== null) {
				setVeterinarianId(value);
			}
		},
		vetSelectItems,
		isInService,
		showActiveVetChangeWarning,
		visitReason,
		setVisitReason,
		reasonPresets: VISIT_REASON_PRESETS,
		applyReasonPreset,
		reasonError,
		reasonTextareaRef,
		notes,
		setNotes,
		handleSaveDetails,
	};
}
