import { useEffect, useMemo, useRef, useState } from "react";
import { useAppForm } from "#/client/shared/components/app-form";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import {
	getNowBangkokIsoDateTime,
	getTodayBangkokIsoDate,
} from "#/shared/helpers/bangkok-date.helper";
import { useEncounterDetailContext } from "../contexts/encounter-detail.context";
import {
	formatEncounterStartedLabel,
	formatWeightDeltaLabel,
	formatWeightKgValue,
	getBangkokIsoDateFromDateTime,
} from "../helpers/encounter-detail-labels.helper";
import {
	encounterQuickWeightFormSchema,
	INITIAL_ENCOUNTER_QUICK_WEIGHT_FORM_VALUES,
} from "../models/encounters-forms.model";

export interface EncounterRecentWeightRow {
	readonly weightId: number;
	readonly weightKgLabel: string;
	readonly measuredDateTimeLabel: string;
	readonly measuredShortDateLabel: string;
}

export function useEncounterWeightCard() {
	const { merged, permissions, recordPetWeight, isRecordingPetWeight } =
		useEncounterDetailContext();
	const [historyExpanded, setHistoryExpanded] = useState(false);

	const { detail, recentWeights, canNavigatePetProfile } = merged;
	const { encounter, weightSummary } = detail;

	const isTerminal =
		encounter.encounterStatus === "CLOSED" ||
		encounter.encounterStatus === "CANCELLED";
	const canRecordWeight = permissions.canRecordVitalsAndIntake && !isTerminal;

	const isWeighedToday = useMemo(() => {
		const latestDateIso = getBangkokIsoDateFromDateTime(
			weightSummary.latestMeasuredAt,
		);
		if (!latestDateIso) return false;
		return latestDateIso === getTodayBangkokIsoDate();
	}, [weightSummary.latestMeasuredAt]);

	const form = useAppForm({
		defaultValues: INITIAL_ENCOUNTER_QUICK_WEIGHT_FORM_VALUES,
		validators: {
			onSubmit: encounterQuickWeightFormSchema,
		},
		onSubmit: async ({ value }) => {
			if (!canRecordWeight || isRecordingPetWeight) return;
			const numericWeight = Number(value.weightKgInput.trim());
			await recordPetWeight({
				encounterId: encounter.encounterId,
				petId: encounter.petId,
				petName: encounter.petName,
				petCode: encounter.petCode,
				newWeightKg: numericWeight,
				measuredAt: getNowBangkokIsoDateTime(),
			});
			form.reset(INITIAL_ENCOUNTER_QUICK_WEIGHT_FORM_VALUES);
		},
	});

	const lastEncounterIdRef = useRef<number>(encounter.encounterId);
	useEffect(() => {
		if (lastEncounterIdRef.current !== encounter.encounterId) {
			lastEncounterIdRef.current = encounter.encounterId;
			setHistoryExpanded(false);
			form.reset(INITIAL_ENCOUNTER_QUICK_WEIGHT_FORM_VALUES);
		}
	}, [encounter.encounterId, form]);

	const recentWeightRows = useMemo<readonly EncounterRecentWeightRow[]>(
		() =>
			recentWeights.slice(0, 5).map((item) => ({
				weightId: item.weightId,
				weightKgLabel: `${item.weightKg.toFixed(2)} กก.`,
				measuredDateTimeLabel: formatEncounterStartedLabel(item.measuredAt),
				measuredShortDateLabel: formatThaiShortDate(item.measuredAt, "—"),
			})),
		[recentWeights],
	);

	return {
		form,
		petId: encounter.petId,
		canRecordWeight,
		isTerminal,
		isRecordingPetWeight,
		canNavigatePetProfile,
		hasLatestWeight: weightSummary.latestWeightKg !== null,
		latestWeightText: formatWeightKgValue(weightSummary.latestWeightKg),
		weightDelta: formatWeightDeltaLabel(weightSummary.deltaKg),
		latestMeasuredLabel: weightSummary.latestMeasuredAt
			? formatEncounterStartedLabel(weightSummary.latestMeasuredAt)
			: null,
		isWeighedToday,
		totalWeightCount: recentWeights.length,
		recentWeightRows,
		historyExpanded,
		toggleHistoryExpanded: () => setHistoryExpanded((prev) => !prev),
	};
}
