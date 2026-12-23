import { useStore } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useCreateEncounterPetAllergyMutation } from "#/client/caches/encounters/mutates/create-encounter-pet-allergy.mutate";
import { listPharmacyProductsQuery } from "#/client/caches/pharmacy/queries/list-pharmacy-products.query";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabSafetyContext } from "#/client/features/encounters/contexts/encounter-tab-safety.context";
import {
	focusFirstInvalidFormControl,
	formatPharmacyProductCategoryLabel,
} from "#/client/features/encounters/helpers/encounter-tab-medications.helper";
import { resolveEncounterSafetyActor } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import { useEncounterSheetDiscardGuard } from "#/client/features/encounters/hooks/use-encounter-sheet-discard-guard";
import {
	ALLERGY_COMMON_NAME_PRESETS,
	ALLERGY_COMMON_REACTION_PRESETS,
	ALLERGY_SEVERITY_OPTIONS,
	ALLERGY_TYPE_OPTIONS,
	ALLERGY_VERIFICATION_CREATE_OPTIONS,
	allergyRecordFormSchema,
	buildInitialAllergyRecordFormValues,
	CLINICAL_DATA_SOURCE_OPTIONS,
	VET_ASSISTANT_DATA_SOURCE_OPTIONS,
} from "#/client/features/encounters/models/encounters-safety-forms.model";
import { useAppForm } from "#/client/shared/components/app-form";
import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";
import type { PetAllergyTypeDto } from "#/shared/schemas/pets/pet-enums.schema";

export interface AllergyLinkableProductOption {
	readonly productId: number;
	readonly key: string;
	readonly productCode: string;
	readonly productName: string;
	readonly genericName: string | null;
	readonly categoryLabel: string;
}

export function useAllergyRecordSheet() {
	const { merged, permissions, currentStaff } = useEncounterDetailContext();
	const {
		capabilities,
		allergySheetOpen,
		allergySheetPrefill,
		setAllergySheetOpen,
	} = useEncounterTabSafetyContext();
	const mutation = useCreateEncounterPetAllergyMutation();
	const productsQuery = useQuery(
		listPharmacyProductsQuery({ status: "ACTIVE" }),
	);
	const [submitError, setSubmitError] = useState<string | null>(null);
	const [productSearchQuery, setProductSearchQuery] = useState("");
	const [productInputDisplay, setProductInputDisplay] = useState("");

	const { encounter } = merged.detail;
	const todayIso = getTodayBangkokIsoDate();
	const canChooseConfirmed = permissions.canConfirmSafety;

	const form = useAppForm({
		defaultValues: buildInitialAllergyRecordFormValues({
			todayIso,
			canConfirmSafety: canChooseConfirmed,
		}),
		validators: {
			onSubmit: allergyRecordFormSchema,
		},
		onSubmitInvalid: () => {
			focusFirstInvalidFormControl();
		},
		onSubmit: async ({ value }) => {
			if (!capabilities.canAddSafetyItem || mutation.isPending) return;
			setSubmitError(null);
			const actor = resolveEncounterSafetyActor({
				currentStaff,
				permissions,
				fallbackVetId: encounter.veterinarianId,
			});
			const supportsProductMatch =
				value.allergyType === "MEDICATION" || value.allergyType === "VACCINE";
			try {
				await mutation.mutateAsync({
					encounterId: encounter.encounterId,
					...actor,
					payload: {
						petId: encounter.petId,
						allergyType: value.allergyType,
						allergenName: value.allergenName.trim(),
						productId:
							supportsProductMatch && value.productId
								? Number(value.productId)
								: null,
						relatedProductName: value.relatedProductName.trim() || null,
						reactionDescription: value.reactionDescription.trim(),
						severity: value.severity,
						dataSource: canChooseConfirmed
							? value.dataSource
							: value.dataSource === "EXTERNAL_RECORD"
								? "EXTERNAL_RECORD"
								: "OWNER_REPORTED",
						verificationStatus: canChooseConfirmed
							? value.verificationStatus
							: "SUSPECTED",
						identifiedDate: value.identifiedDate.trim() || todayIso,
						notes: value.notes.trim() || null,
						encounterCode: encounter.encounterNumber,
					},
				});
				setAllergySheetOpen(false);
			} catch (error) {
				setSubmitError(
					error instanceof Error
						? error.message
						: "ไม่สามารถบันทึกประวัติการแพ้ได้ กรุณาลองใหม่อีกครั้ง",
				);
			}
		},
	});

	useEffect(() => {
		if (!allergySheetOpen) return;
		setSubmitError(null);
		setProductSearchQuery("");
		setProductInputDisplay("");
		form.reset(
			buildInitialAllergyRecordFormValues({
				todayIso,
				canConfirmSafety: canChooseConfirmed,
				allergenName: allergySheetPrefill?.allergenName,
				reactionDescription: allergySheetPrefill?.reactionDescription,
			}),
		);
	}, [
		allergySheetOpen,
		allergySheetPrefill,
		canChooseConfirmed,
		form,
		todayIso,
	]);

	const isDirty = useStore(form.store, (state) => state.isDirty);
	const activeAllergyType = useStore(
		form.store,
		(state) => state.values.allergyType,
	);
	const selectedProductId = useStore(
		form.store,
		(state) => state.values.productId,
	);

	const showProductMatcher =
		activeAllergyType === "MEDICATION" || activeAllergyType === "VACCINE";

	const linkableProductOptions = useMemo<
		readonly AllergyLinkableProductOption[]
	>(() => {
		if (!showProductMatcher) return [];
		const targetCategory =
			activeAllergyType === "VACCINE" ? "VACCINE" : "MEDICATION";
		return (productsQuery.data ?? [])
			.filter(
				(product) =>
					product.status === "ACTIVE" &&
					product.productCategory === targetCategory,
			)
			.map((product) => ({
				productId: product.productId,
				key: String(product.productId),
				productCode: product.productCode,
				productName: product.productName,
				genericName: product.genericName,
				categoryLabel: formatPharmacyProductCategoryLabel(
					product.productCategory,
				),
			}));
	}, [activeAllergyType, productsQuery.data, showProductMatcher]);

	const filteredProductOptions = useMemo(() => {
		const keyword = productSearchQuery.trim().toLowerCase();
		if (!keyword) return linkableProductOptions;
		return linkableProductOptions.filter((option) => {
			const haystack =
				`${option.productName} ${option.genericName ?? ""} ${option.productCode} ${option.categoryLabel}`.toLowerCase();
			return haystack.includes(keyword);
		});
	}, [linkableProductOptions, productSearchQuery]);

	const selectedProduct = useMemo<AllergyLinkableProductOption | null>(
		() =>
			linkableProductOptions.find((item) => item.key === selectedProductId) ??
			null,
		[linkableProductOptions, selectedProductId],
	);

	const selectProductOption = useCallback(
		(option: AllergyLinkableProductOption | null) => {
			if (!option) {
				form.setFieldValue("productId", "");
				setProductInputDisplay("");
				setProductSearchQuery("");
				return;
			}
			form.setFieldValue("productId", option.key);
			setProductInputDisplay(option.productName);
			setProductSearchQuery("");
			if (!form.getFieldValue("allergenName").trim()) {
				form.setFieldValue("allergenName", option.productName);
			}
			if (!form.getFieldValue("relatedProductName").trim()) {
				form.setFieldValue(
					"relatedProductName",
					option.genericName ?? option.productName,
				);
			}
		},
		[form],
	);

	const handleAllergyTypeChange = useCallback(
		(nextType: PetAllergyTypeDto) => {
			if (nextType !== activeAllergyType) {
				form.setFieldValue("productId", "");
				setProductInputDisplay("");
				setProductSearchQuery("");
			}
		},
		[activeAllergyType, form],
	);

	const handleClose = useCallback(() => {
		setAllergySheetOpen(false);
	}, [setAllergySheetOpen]);

	const {
		isDiscardDialogOpen,
		setIsDiscardDialogOpen,
		handleSheetOpenChange,
		requestClose,
		confirmDiscardAndClose,
	} = useEncounterSheetDiscardGuard({
		isDirty,
		isSubmitting: mutation.isPending,
		onClose: handleClose,
	});

	return {
		formId: "allergy-record-form",
		form,
		open: allergySheetOpen,
		onOpenChange: handleSheetOpenChange,
		requestClose,
		isDiscardDialogOpen,
		setIsDiscardDialogOpen,
		confirmDiscardAndClose,
		petName: encounter.petName,
		petCode: encounter.petCode,
		canChooseConfirmed,
		hasIntakePrefill: Boolean(allergySheetPrefill),
		allergyTypeOptions: ALLERGY_TYPE_OPTIONS,
		severityOptions: ALLERGY_SEVERITY_OPTIONS,
		commonAllergenPresets: ALLERGY_COMMON_NAME_PRESETS,
		commonReactionPresets: ALLERGY_COMMON_REACTION_PRESETS,
		dataSourceOptions: canChooseConfirmed
			? CLINICAL_DATA_SOURCE_OPTIONS
			: VET_ASSISTANT_DATA_SOURCE_OPTIONS,
		verificationOptions: ALLERGY_VERIFICATION_CREATE_OPTIONS,
		showProductMatcher,
		activeAllergyType,
		linkableProductOptions,
		filteredProductOptions,
		selectedProduct,
		productInputDisplay,
		setProductInputDisplay,
		setProductSearchQuery,
		selectProductOption,
		handleAllergyTypeChange,
		isSubmitting: mutation.isPending,
		submitError,
		clearSubmitError: () => setSubmitError(null),
	};
}
