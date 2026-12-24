import { useStore } from "@tanstack/react-form";
import { useEffect, useId, useMemo, useState } from "react";
import { useRecordAnesthesiaMonitoringLogMutation } from "#/client/caches/encounters/mutates/record-anesthesia-monitoring-log.mutate";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabSurgeryContext } from "#/client/features/encounters/contexts/encounter-tab-surgery.context";
import { focusFirstInvalidFormControl } from "#/client/features/encounters/helpers/encounter-tab-medications.helper";
import { resolveEncounterSafetyActor } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import { ANESTHESIA_PHASE_META } from "#/client/features/encounters/helpers/encounter-tab-surgery.helper";
import { useEncounterSheetDiscardGuard } from "#/client/features/encounters/hooks/use-encounter-sheet-discard-guard";
import type { AnesthesiaLogSheetFormValues } from "#/client/features/encounters/models/encounters-surgery-forms.model";
import { anesthesiaLogSheetFormSchema } from "#/client/features/encounters/models/encounters-surgery-forms.model";
import type { AppFormSelectOption } from "#/client/shared/components/app-form";
import { useAppForm } from "#/client/shared/components/app-form";

export function useAnesthesiaLogSheet() {
	const formId = useId();
	const { merged, permissions, currentStaff } = useEncounterDetailContext();
	const { anesthesiaTargetSurgery, closeAnesthesiaLogSheet } =
		useEncounterTabSurgeryContext();
	const mutation = useRecordAnesthesiaMonitoringLogMutation();
	const [submitError, setSubmitError] = useState<string | null>(null);

	const { encounter } = merged.detail;
	const actor = resolveEncounterSafetyActor({
		currentStaff,
		permissions,
		fallbackVetId: encounter.veterinarianId,
	});

	const phaseOptions = useMemo<readonly AppFormSelectOption[]>(
		() => [
			{ value: "PRE_OP", label: ANESTHESIA_PHASE_META.PRE_OP.label },
			{ value: "INTRA_OP", label: ANESTHESIA_PHASE_META.INTRA_OP.label },
			{ value: "RECOVERY", label: ANESTHESIA_PHASE_META.RECOVERY.label },
		],
		[],
	);

	const form = useAppForm({
		defaultValues: {
			phase: "INTRA_OP",
			heartRateBpm: "",
			respiratoryRateBpm: "",
			spo2Percent: "",
			temperatureC: "",
			notes: "",
		} as AnesthesiaLogSheetFormValues,
		validators: {
			onSubmit: anesthesiaLogSheetFormSchema,
		},
		onSubmitInvalid: () => {
			focusFirstInvalidFormControl();
		},
		onSubmit: async ({ value }) => {
			if (mutation.isPending || !anesthesiaTargetSurgery) return;
			setSubmitError(null);

			const parseOptionalInt = (raw: string): number | null => {
				if (!raw.trim()) return null;
				const num = Number(raw);
				return Number.isInteger(num) ? num : Number.NaN;
			};
			const parseOptionalFloat = (raw: string): number | null => {
				if (!raw.trim()) return null;
				const num = Number(raw);
				return Number.isFinite(num) ? num : Number.NaN;
			};

			const hr = parseOptionalInt(value.heartRateBpm);
			const rr = parseOptionalInt(value.respiratoryRateBpm);
			const spo2 = parseOptionalInt(value.spo2Percent);
			const temp = parseOptionalFloat(value.temperatureC);

			if (Number.isNaN(hr) || Number.isNaN(rr) || Number.isNaN(spo2)) {
				setSubmitError("ค่าชีพจร อัตราหายใจ และออกซิเจนต้องเป็นจำนวนเต็มที่ถูกต้อง");
				return;
			}
			if (Number.isNaN(temp)) {
				setSubmitError("อุณหภูมิร่างกายต้องเป็นตัวเลขที่ถูกต้อง (เช่น 38.2)");
				return;
			}

			try {
				await mutation.mutateAsync({
					encounterId: encounter.encounterId,
					actorStaffId: actor.actorStaffId,
					actorRole: actor.actorRole,
					surgeryRecordId: anesthesiaTargetSurgery.surgeryRecordId,
					phase: value.phase,
					heartRateBpm: hr,
					respiratoryRateBpm: rr,
					spo2Percent: spo2,
					temperatureC: temp,
					notes: value.notes.trim() || null,
				});
				closeAnesthesiaLogSheet();
			} catch (error) {
				setSubmitError(
					error instanceof Error
						? error.message
						: "ไม่สามารถบันทึกค่าเฝ้าระวังได้ กรุณาตรวจสอบข้อมูลอีกครั้ง",
				);
			}
		},
	});

	const isFormDirty = useStore(form.store, (state) => state.isDirty);

	useEffect(() => {
		if (!anesthesiaTargetSurgery) return;
		setSubmitError(null);
		const defaultPhase =
			anesthesiaTargetSurgery.surgeryStatus === "IN_RECOVERY"
				? "RECOVERY"
				: anesthesiaTargetSurgery.monitoringLogs.length === 0
					? "PRE_OP"
					: "INTRA_OP";

		form.reset({
			phase: defaultPhase,
			heartRateBpm: "",
			respiratoryRateBpm: "",
			spo2Percent: "",
			temperatureC: "",
			notes: "",
		});
	}, [anesthesiaTargetSurgery, form]);

	const discardGuard = useEncounterSheetDiscardGuard({
		isDirty: isFormDirty,
		isSubmitting: mutation.isPending,
		onClose: closeAnesthesiaLogSheet,
	});

	return {
		open: Boolean(anesthesiaTargetSurgery),
		surgery: anesthesiaTargetSurgery,
		actorName: currentStaff?.fullName ?? encounter.veterinarianName,
		formId,
		form,
		phaseOptions,
		submitError,
		isSubmitting: mutation.isPending,
		...discardGuard,
	};
}
