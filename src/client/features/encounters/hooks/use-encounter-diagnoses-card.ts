import { useEffect, useMemo, useRef, useState } from "react";
import { useAppForm } from "#/client/shared/components/app-form";
import { useEncounterDetailContext } from "../contexts/encounter-detail.context";
import {
	formatEncounterStartedLabel,
	getDiagnosisTypeBadgeMeta,
} from "../helpers/encounter-detail-labels.helper";
import type {
	AddDiagnosisFormValues,
	CommonVeterinaryDiagnosisOption,
} from "../models/encounters-forms.model";
import {
	addDiagnosisFormSchema,
	COMMON_VETERINARY_DIAGNOSES,
	INITIAL_ADD_DIAGNOSIS_FORM_VALUES,
} from "../models/encounters-forms.model";

export interface EncounterDiagnosisDisplayItem {
	readonly diagnosisId: number;
	readonly diagnosisName: string;
	readonly typeLabel: string;
	readonly typeTone: "info" | "warning" | "ghost";
	readonly isPrimary: boolean;
	readonly notes: string | null;
	readonly diagnosedByName: string;
	readonly createdAtLabel: string;
}

function buildInitialDiagnosisFormValues(
	existingCount: number,
): AddDiagnosisFormValues {
	return {
		...INITIAL_ADD_DIAGNOSIS_FORM_VALUES,
		isPrimary: existingCount === 0,
	};
}

export function findDiagnosisCatalogOptionByLabel(
	diagnosisName: string,
): CommonVeterinaryDiagnosisOption | null {
	const trimmed = diagnosisName.trim();
	if (trimmed.length === 0) return null;
	return (
		COMMON_VETERINARY_DIAGNOSES.find((item) => item.label === trimmed) ?? null
	);
}

export function useEncounterDiagnosesCard() {
	const {
		merged,
		permissions,
		currentStaff,
		addDiagnosis,
		isAddingDiagnosis,
		setPrimaryDiagnosis,
		isSettingPrimaryDiagnosis,
		removeDiagnosis,
		isRemovingDiagnosis,
	} = useEncounterDetailContext();
	const [catalogSearchQuery, setCatalogSearchQuery] = useState("");

	const { encounter, diagnoses } = merged.detail;
	const isTerminal =
		encounter.encounterStatus === "CLOSED" ||
		encounter.encounterStatus === "CANCELLED";
	const canManageDiagnoses = permissions.canCloseEncounter && !isTerminal;
	const diagnosedByStaffId = currentStaff?.staffId ?? encounter.veterinarianId;

	const form = useAppForm({
		defaultValues: buildInitialDiagnosisFormValues(diagnoses.length),
		validators: {
			onSubmit: addDiagnosisFormSchema,
		},
		onSubmit: async ({ value }) => {
			if (!canManageDiagnoses || isAddingDiagnosis) return;
			await addDiagnosis({
				encounterId: encounter.encounterId,
				diagnosisName: value.diagnosisName.trim(),
				diagnosisType: value.diagnosisType,
				isPrimary: value.isPrimary || diagnoses.length === 0,
				notes: value.notes.trim() || null,
				diagnosedByStaffId,
			});
			setCatalogSearchQuery("");
			form.reset(buildInitialDiagnosisFormValues(diagnoses.length + 1));
		},
	});

	const lastEncounterIdRef = useRef<number>(encounter.encounterId);
	useEffect(() => {
		if (lastEncounterIdRef.current !== encounter.encounterId) {
			lastEncounterIdRef.current = encounter.encounterId;
			setCatalogSearchQuery("");
			form.reset(buildInitialDiagnosisFormValues(diagnoses.length));
		}
	}, [diagnoses.length, encounter.encounterId, form]);

	const filteredCatalogOptions = useMemo<
		readonly CommonVeterinaryDiagnosisOption[]
	>(() => {
		const keyword = catalogSearchQuery.trim().toLowerCase();
		if (keyword.length === 0) return COMMON_VETERINARY_DIAGNOSES;
		return COMMON_VETERINARY_DIAGNOSES.filter(
			(item) =>
				item.label.toLowerCase().includes(keyword) ||
				item.category.toLowerCase().includes(keyword),
		);
	}, [catalogSearchQuery]);

	const sortedDiagnoses = useMemo<readonly EncounterDiagnosisDisplayItem[]>(
		() =>
			[...diagnoses]
				.sort((a, b) => {
					if (a.isPrimary !== b.isPrimary) {
						return a.isPrimary ? -1 : 1;
					}
					return Date.parse(b.createdAt) - Date.parse(a.createdAt);
				})
				.map((item) => {
					const typeMeta = getDiagnosisTypeBadgeMeta(item.diagnosisType);
					return {
						diagnosisId: item.diagnosisId,
						diagnosisName: item.diagnosisName,
						typeLabel: typeMeta.label,
						typeTone: typeMeta.tone,
						isPrimary: item.isPrimary,
						notes: item.notes,
						diagnosedByName: item.diagnosedByName ?? "สัตวแพทย์",
						createdAtLabel: formatEncounterStartedLabel(item.createdAt),
					};
				}),
		[diagnoses],
	);

	const handleSetPrimary = async (diagnosisId: number) => {
		if (!canManageDiagnoses || isSettingPrimaryDiagnosis) return;
		await setPrimaryDiagnosis({
			encounterId: encounter.encounterId,
			diagnosisId,
		});
	};

	const handleRemoveDiagnosis = async (diagnosisId: number) => {
		if (!canManageDiagnoses || isRemovingDiagnosis) return;
		await removeDiagnosis({
			encounterId: encounter.encounterId,
			diagnosisId,
		});
	};

	return {
		form,
		isTerminal,
		canManageDiagnoses,
		isAddingDiagnosis,
		isMutatingDiagnoses: isSettingPrimaryDiagnosis || isRemovingDiagnosis,
		diagnoses: sortedDiagnoses,
		catalogOptions: COMMON_VETERINARY_DIAGNOSES,
		filteredCatalogOptions,
		setCatalogSearchQuery,
		findSelectedCatalogOption: findDiagnosisCatalogOptionByLabel,
		handleSetPrimary,
		handleRemoveDiagnosis,
	};
}
