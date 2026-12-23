import { useStore } from "@tanstack/react-form";
import { useEffect, useMemo, useState } from "react";
import { useRecordEncounterInClinicMedicationMutation } from "#/client/caches/encounters/mutates/record-encounter-in-clinic-medication.mutate";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabMedicationsContext } from "#/client/features/encounters/contexts/encounter-tab-medications.context";
import type { PharmacyMedicationOption } from "#/client/features/encounters/helpers/encounter-tab-medications.helper";
import {
	evaluateMedicationSafetyWarnings,
	focusFirstInvalidFormControl,
	formatEstimatedSubtotalBaht,
} from "#/client/features/encounters/helpers/encounter-tab-medications.helper";
import { resolveEncounterSafetyActor } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import {
	INITIAL_IN_CLINIC_MEDICATION_FORM_VALUES,
	inClinicMedicationFormSchema,
} from "#/client/features/encounters/models/encounters-medications-forms.model";
import { useAppForm } from "#/client/shared/components/app-form";

export function useInClinicMedicationSheet() {
	const { merged, permissions, currentStaff } = useEncounterDetailContext();
	const {
		capabilities,
		inClinicProductOptions,
		inClinicMedSheetOpen,
		setInClinicMedSheetOpen,
	} = useEncounterTabMedicationsContext();
	const mutation = useRecordEncounterInClinicMedicationMutation();
	const [submitError, setSubmitError] = useState<string | null>(null);
	const [productSearchQuery, setProductSearchQuery] = useState("");
	const [productInputDisplay, setProductInputDisplay] = useState("");

	const { encounter, weightSummary } = merged.detail;
	const allergies = merged.allergyRecords?.allergies ?? [];
	const chronicConditions = merged.allergyRecords?.chronicConditions ?? [];
	const medicalAlerts = merged.allergyRecords?.medicalAlerts ?? [];

	const form = useAppForm({
		defaultValues: INITIAL_IN_CLINIC_MEDICATION_FORM_VALUES,
		validators: {
			onSubmit: inClinicMedicationFormSchema,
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
					productId: Number(value.productId),
					qtyUsed: Number(value.qtyUsed),
					isBillable: value.isBillable,
					notes: value.notes.trim() || null,
				});
				setInClinicMedSheetOpen(false);
			} catch (error) {
				setSubmitError(
					error instanceof Error
						? error.message
						: "ไม่สามารถบันทึกยาหรือเวชภัณฑ์ในห้องตรวจได้ กรุณาลองใหม่อีกครั้ง",
				);
			}
		},
	});

	useEffect(() => {
		if (!inClinicMedSheetOpen) return;
		setSubmitError(null);
		setProductSearchQuery("");
		setProductInputDisplay("");
		form.reset(INITIAL_IN_CLINIC_MEDICATION_FORM_VALUES);
	}, [form, inClinicMedSheetOpen]);

	const selectedProductId = useStore(
		form.store,
		(state) => state.values.productId,
	);
	const qtyUsedText = useStore(form.store, (state) => state.values.qtyUsed);
	const isBillable = useStore(form.store, (state) => state.values.isBillable);

	const selectedProduct = useMemo<PharmacyMedicationOption | null>(
		() =>
			inClinicProductOptions.find((item) => item.key === selectedProductId) ??
			null,
		[inClinicProductOptions, selectedProductId],
	);

	const filteredProductOptions = useMemo(() => {
		const keyword = productSearchQuery.trim().toLowerCase();
		if (!keyword) return inClinicProductOptions;
		return inClinicProductOptions.filter((option) => {
			const haystack =
				`${option.productName} ${option.genericName ?? ""} ${option.productCode} ${option.categoryLabel}`.toLowerCase();
			return haystack.includes(keyword);
		});
	}, [inClinicProductOptions, productSearchQuery]);

	const selectProductOption = (option: PharmacyMedicationOption | null) => {
		if (!option) {
			form.setFieldValue("productId", "");
			setProductInputDisplay("");
			setProductSearchQuery("");
			return;
		}
		form.setFieldValue("productId", option.key);
		form.setFieldValue("isBillable", option.defaultBillableForInClinic);
		setProductInputDisplay(option.productName);
		setProductSearchQuery("");
	};

	const parsedQtyUsed = useMemo(() => {
		const parsed = Number(qtyUsedText);
		return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
	}, [qtyUsedText]);

	const safetyEvaluation = useMemo(
		() =>
			evaluateMedicationSafetyWarnings({
				product: selectedProduct,
				qtyRequested: parsedQtyUsed,
				allergies,
				chronicConditions,
				medicalAlerts,
			}),
		[
			allergies,
			chronicConditions,
			medicalAlerts,
			parsedQtyUsed,
			selectedProduct,
		],
	);

	const estimatedLineTotalLabel = useMemo(() => {
		if (!selectedProduct || parsedQtyUsed === null) return null;
		if (!isBillable) return "0 บาท (รวมในค่าหัตถการแล้ว)";
		return formatEstimatedSubtotalBaht(
			selectedProduct.sellingPrice * parsedQtyUsed,
		);
	}, [isBillable, parsedQtyUsed, selectedProduct]);

	const handleOpenChange = (nextOpen: boolean) => {
		if (mutation.isPending && !nextOpen) return;
		setInClinicMedSheetOpen(nextOpen);
	};

	return {
		formId: "in-clinic-medication-form",
		form,
		open: inClinicMedSheetOpen,
		onOpenChange: handleOpenChange,
		petName: encounter.petName,
		petCode: encounter.petCode,
		latestWeightKg: weightSummary.latestWeightKg,
		inClinicProductOptions,
		filteredProductOptions,
		selectedProduct,
		productInputDisplay,
		setProductInputDisplay,
		setProductSearchQuery,
		selectProductOption,
		safetyEvaluation,
		isBillable,
		estimatedLineTotalLabel,
		isSubmitting: mutation.isPending,
		submitError,
		clearSubmitError: () => setSubmitError(null),
	};
}
