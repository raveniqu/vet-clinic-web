import { useStore } from "@tanstack/react-form";
import { useEffect, useMemo, useRef, useState } from "react";
import { useCreateEncounterPrescriptionMutation } from "#/client/caches/encounters/mutates/create-encounter-prescription.mutate";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabMedicationsContext } from "#/client/features/encounters/contexts/encounter-tab-medications.context";
import type {
	MedicationSafetyEvaluationResult,
	PharmacyMedicationOption,
} from "#/client/features/encounters/helpers/encounter-tab-medications.helper";
import {
	evaluateMedicationSafetyWarnings,
	focusFirstInvalidFormControl,
} from "#/client/features/encounters/helpers/encounter-tab-medications.helper";
import { resolveEncounterSafetyActor } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import type {
	PrescriptionFormItemValues,
	PrescriptionOrderFormValues,
} from "#/client/features/encounters/models/encounters-medications-forms.model";
import {
	createEmptyPrescriptionFormItem,
	PRESCRIPTION_DURATION_PRESETS,
	PRESCRIPTION_FREQUENCY_PRESETS,
	prescriptionOrderFormSchema,
} from "#/client/features/encounters/models/encounters-medications-forms.model";
import { useAppForm } from "#/client/shared/components/app-form";

export function usePrescriptionOrderSheet() {
	const { merged, permissions, currentStaff } = useEncounterDetailContext();
	const {
		capabilities,
		prescriptionProductOptions,
		prescriptionSheetOpen,
		setPrescriptionSheetOpen,
	} = useEncounterTabMedicationsContext();
	const mutation = useCreateEncounterPrescriptionMutation();
	const [submitError, setSubmitError] = useState<string | null>(null);
	const rowSeqRef = useRef(1);
	const [rowSearchQueries, setRowSearchQueries] = useState<
		Readonly<Record<string, string>>
	>({});
	const [rowInputDisplays, setRowInputDisplays] = useState<
		Readonly<Record<string, string>>
	>({});

	const { encounter, weightSummary } = merged.detail;
	const allergies = merged.allergyRecords?.allergies ?? [];
	const chronicConditions = merged.allergyRecords?.chronicConditions ?? [];
	const medicalAlerts = merged.allergyRecords?.medicalAlerts ?? [];

	const nextRowKey = () => {
		const seq = rowSeqRef.current;
		rowSeqRef.current += 1;
		return `rx-row-${seq}`;
	};

	const form = useAppForm({
		defaultValues: {
			notes: "",
			items: [createEmptyPrescriptionFormItem("rx-row-0")],
		} as PrescriptionOrderFormValues,
		validators: {
			onSubmit: prescriptionOrderFormSchema,
		},
		onSubmitInvalid: () => {
			focusFirstInvalidFormControl();
		},
		onSubmit: async ({ value }) => {
			if (!capabilities.canManageOrders || mutation.isPending) return;
			setSubmitError(null);
			const actor = resolveEncounterSafetyActor({
				currentStaff,
				permissions,
				fallbackVetId: encounter.veterinarianId,
			});
			try {
				await mutation.mutateAsync({
					encounterId: encounter.encounterId,
					...actor,
					notes: value.notes.trim() || null,
					items: value.items.map((row) => ({
						productId: Number(row.productId),
						orderedQty: Number(row.orderedQty),
						dosageInstruction: row.dosageInstruction.trim(),
						frequency: row.frequency.trim() || null,
						durationDays: row.durationDays.trim()
							? Number(row.durationDays.trim())
							: null,
						notes: row.notes.trim() || null,
					})),
				});
				setPrescriptionSheetOpen(false);
			} catch (error) {
				setSubmitError(
					error instanceof Error
						? error.message
						: "ไม่สามารถออกใบสั่งยากลับบ้านได้ กรุณาลองใหม่อีกครั้ง",
				);
			}
		},
	});

	useEffect(() => {
		if (!prescriptionSheetOpen) return;
		setSubmitError(null);
		const firstKey = `rx-row-${rowSeqRef.current}`;
		rowSeqRef.current += 1;
		setRowSearchQueries({});
		setRowInputDisplays({});
		form.reset({
			notes: "",
			items: [createEmptyPrescriptionFormItem(firstKey)],
		});
	}, [form, prescriptionSheetOpen]);

	const items = useStore(form.store, (state) => state.values.items);

	const getFilteredProductsForRow = (
		localKey: string,
	): readonly PharmacyMedicationOption[] => {
		const keyword = (rowSearchQueries[localKey] ?? "").trim().toLowerCase();
		if (!keyword) return prescriptionProductOptions;
		return prescriptionProductOptions.filter((option) => {
			const haystack =
				`${option.productName} ${option.genericName ?? ""} ${option.productCode} ${option.categoryLabel}`.toLowerCase();
			return haystack.includes(keyword);
		});
	};

	const findSelectedProductForRow = (
		row: PrescriptionFormItemValues,
	): PharmacyMedicationOption | null =>
		prescriptionProductOptions.find((item) => item.key === row.productId) ??
		null;

	const selectProductForRow = (
		index: number,
		localKey: string,
		option: PharmacyMedicationOption | null,
	) => {
		const currentItems = form.getFieldValue("items");
		const updatedItems = currentItems.map((row, rowIndex) =>
			rowIndex === index
				? {
						...row,
						productId: option ? option.key : "",
					}
				: row,
		);
		form.setFieldValue("items", updatedItems);
		setRowInputDisplays((prev) => ({
			...prev,
			[localKey]: option ? option.productName : "",
		}));
		setRowSearchQueries((prev) => ({
			...prev,
			[localKey]: "",
		}));
	};

	const setRowSearchText = (
		localKey: string,
		inputDisplay: string,
		searchQuery: string,
	) => {
		setRowInputDisplays((prev) => ({ ...prev, [localKey]: inputDisplay }));
		setRowSearchQueries((prev) => ({ ...prev, [localKey]: searchQuery }));
	};

	const addItemRow = () => {
		const currentItems = form.getFieldValue("items");
		if (currentItems.length >= 20) return;
		form.setFieldValue("items", [
			...currentItems,
			createEmptyPrescriptionFormItem(nextRowKey()),
		]);
	};

	const removeItemRow = (index: number) => {
		const currentItems = form.getFieldValue("items");
		if (currentItems.length <= 1) return;
		form.setFieldValue(
			"items",
			currentItems.filter((_, rowIndex) => rowIndex !== index),
		);
	};

	const applyFrequencyPreset = (index: number, preset: string) => {
		const currentItems = form.getFieldValue("items");
		form.setFieldValue(
			"items",
			currentItems.map((row, rowIndex) =>
				rowIndex === index ? { ...row, frequency: preset } : row,
			),
		);
	};

	const applyDurationPreset = (index: number, days: string) => {
		const currentItems = form.getFieldValue("items");
		form.setFieldValue(
			"items",
			currentItems.map((row, rowIndex) =>
				rowIndex === index ? { ...row, durationDays: days } : row,
			),
		);
	};

	const safetyByLocalKey = useMemo(() => {
		const map = new Map<string, MedicationSafetyEvaluationResult>();
		for (const row of items) {
			const product =
				prescriptionProductOptions.find((item) => item.key === row.productId) ??
				null;
			const parsedQty = Number(row.orderedQty);
			const qtyRequested =
				Number.isFinite(parsedQty) && parsedQty > 0 ? parsedQty : null;
			map.set(
				row.localKey,
				evaluateMedicationSafetyWarnings({
					product,
					qtyRequested,
					allergies,
					chronicConditions,
					medicalAlerts,
				}),
			);
		}
		return map;
	}, [
		allergies,
		chronicConditions,
		items,
		medicalAlerts,
		prescriptionProductOptions,
	]);

	const activeSafetyHighlights = useMemo(() => {
		const confirmedAllergies = allergies
			.filter(
				(item) =>
					item.verificationStatus === "CONFIRMED" ||
					item.verificationStatus === "SUSPECTED",
			)
			.map((item) => item.allergenName);
		const activeConditionNames = chronicConditions
			.filter((item) => item.conditionStatus !== "RESOLVED")
			.map((item) => item.conditionName);
		const alertTitles = medicalAlerts
			.filter((item) => item.isActive)
			.map((item) => item.title);
		return {
			confirmedAllergies,
			activeConditionNames,
			alertTitles,
			hasAnySafetyRisk:
				confirmedAllergies.length > 0 ||
				activeConditionNames.length > 0 ||
				alertTitles.length > 0,
		};
	}, [allergies, chronicConditions, medicalAlerts]);

	const handleOpenChange = (nextOpen: boolean) => {
		if (mutation.isPending && !nextOpen) return;
		setPrescriptionSheetOpen(nextOpen);
	};

	return {
		formId: "prescription-order-form",
		form,
		open: prescriptionSheetOpen,
		onOpenChange: handleOpenChange,
		petName: encounter.petName,
		petCode: encounter.petCode,
		latestWeightKg: weightSummary.latestWeightKg,
		activeSafetyHighlights,
		items,
		prescriptionProductOptions,
		rowInputDisplays,
		getFilteredProductsForRow,
		findSelectedProductForRow,
		selectProductForRow,
		setRowSearchText,
		addItemRow,
		removeItemRow,
		applyFrequencyPreset,
		applyDurationPreset,
		safetyByLocalKey,
		frequencyPresets: PRESCRIPTION_FREQUENCY_PRESETS,
		durationPresets: PRESCRIPTION_DURATION_PRESETS,
		isSubmitting: mutation.isPending,
		submitError,
		clearSubmitError: () => setSubmitError(null),
	};
}
