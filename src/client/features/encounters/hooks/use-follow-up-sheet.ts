import { useStore } from "@tanstack/react-form";
import { useEffect, useId, useMemo, useState } from "react";
import { useCreateEncounterFollowUpMutation } from "#/client/caches/encounters/mutates/create-encounter-follow-up.mutate";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabDocumentsContext } from "#/client/features/encounters/contexts/encounter-tab-documents.context";
import { focusFirstInvalidFormControl } from "#/client/features/encounters/helpers/encounter-tab-medications.helper";
import { resolveEncounterSafetyActor } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import { useEncounterSheetDiscardGuard } from "#/client/features/encounters/hooks/use-encounter-sheet-discard-guard";
import type { FollowUpSheetFormValues } from "#/client/features/encounters/models/encounters-documents-forms.model";
import {
	FOLLOW_UP_DATE_OFFSET_PRESETS,
	FOLLOW_UP_REASON_PRESETS,
	FOLLOW_UP_TYPE_DESCRIPTIONS,
	FOLLOW_UP_TYPE_LABELS,
	FOLLOW_UP_TYPE_ORDER,
	followUpSheetFormSchema,
} from "#/client/features/encounters/models/encounters-documents-forms.model";
import { useAppForm } from "#/client/shared/components/app-form";
import { addDaysToIsoDate } from "#/client/shared/helpers/bangkok-time.helper";
import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";

export function useFollowUpSheet() {
	const formId = useId();
	const { merged, permissions, currentStaff } = useEncounterDetailContext();
	const { followUpSheetOpen, closeFollowUpSheet } =
		useEncounterTabDocumentsContext();

	const createMutation = useCreateEncounterFollowUpMutation();
	const isSubmitting = createMutation.isPending;

	const [submitError, setSubmitError] = useState<string | null>(null);
	const { encounter } = merged.detail;
	const actor = resolveEncounterSafetyActor({
		currentStaff,
		permissions,
		fallbackVetId: encounter.veterinarianId,
	});

	const todayIso = getTodayBangkokIsoDate();
	const defaultRecommendedDate = addDaysToIsoDate(todayIso, 7);

	const typeOptions = useMemo(
		() =>
			FOLLOW_UP_TYPE_ORDER.map((typeValue) => ({
				value: typeValue,
				label: FOLLOW_UP_TYPE_LABELS[typeValue],
				description: FOLLOW_UP_TYPE_DESCRIPTIONS[typeValue],
			})),
		[],
	);

	const dateOffsetPresets = useMemo(
		() =>
			FOLLOW_UP_DATE_OFFSET_PRESETS.map((preset) => ({
				...preset,
				isoDate: addDaysToIsoDate(todayIso, preset.offsetDays),
			})),
		[todayIso],
	);

	const form = useAppForm({
		defaultValues: {
			followUpType: "RECHECK",
			recommendedDate: defaultRecommendedDate,
			reason: "",
		} as FollowUpSheetFormValues,
		validators: {
			onSubmit: followUpSheetFormSchema,
		},
		onSubmitInvalid: () => {
			focusFirstInvalidFormControl();
		},
		onSubmit: async ({ value }) => {
			if (isSubmitting) return;
			setSubmitError(null);

			try {
				await createMutation.mutateAsync({
					encounterId: encounter.encounterId,
					actorStaffId: actor.actorStaffId,
					actorRole: actor.actorRole,
					followUpType: value.followUpType,
					recommendedDate: value.recommendedDate,
					reason: value.reason.trim(),
					partySnapshot: {
						petId: encounter.petId,
						petCode: encounter.petCode,
						petName: encounter.petName,
						speciesName: encounter.speciesName,
						speciesGroup: encounter.speciesGroup,
						breedName: encounter.breedName,
						petStatus: encounter.petStatus,
						ownerId: encounter.ownerId,
						ownerName: encounter.ownerName,
						ownerPhone: encounter.ownerPhone,
					},
				});
				closeFollowUpSheet();
			} catch (err) {
				setSubmitError(
					err instanceof Error
						? err.message
						: "ไม่สามารถเพิ่มรายการติดตามผลได้ กรุณาลองใหม่อีกครั้ง",
				);
			}
		},
	});

	useEffect(() => {
		if (!followUpSheetOpen) return;
		setSubmitError(null);
		form.reset({
			followUpType: "RECHECK",
			recommendedDate: addDaysToIsoDate(getTodayBangkokIsoDate(), 7),
			reason: "",
		});
	}, [followUpSheetOpen, form]);

	const isDirty = useStore(form.store, (state) => state.isDirty);

	const discardGuard = useEncounterSheetDiscardGuard({
		isDirty,
		isSubmitting,
		onClose: closeFollowUpSheet,
	});

	const clearSubmitError = () => {
		if (submitError) {
			setSubmitError(null);
		}
	};

	const applyDateOffsetPreset = (offsetDays: number) => {
		clearSubmitError();
		form.setFieldValue(
			"recommendedDate",
			addDaysToIsoDate(getTodayBangkokIsoDate(), offsetDays),
		);
	};

	return {
		open: followUpSheetOpen,
		formId,
		form,
		encounter,
		typeOptions,
		dateOffsetPresets,
		reasonPresets: FOLLOW_UP_REASON_PRESETS,
		applyDateOffsetPreset,
		clearSubmitError,
		isSubmitting,
		submitError,
		...discardGuard,
	};
}
