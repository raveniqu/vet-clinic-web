import { useStore } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { useCreateEncounterVaccinePlanMutation } from "#/client/caches/encounters/mutates/create-encounter-vaccine-plan.mutate";
import { listPharmacyProductsQuery } from "#/client/caches/pharmacy/queries/list-pharmacy-products.query";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabSafetyContext } from "#/client/features/encounters/contexts/encounter-tab-safety.context";
import {
	buildSuggestedTargetDiseasesFromProduct,
	computeSuggestedNextVaccineDate,
	findMatchingVaccineSafetyWarnings,
	formatPharmacyQuantity,
	formatPharmacyStorageConditionLabel,
	inferPreventiveCategoryFromProduct,
	resolveEncounterSafetyActor,
} from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import {
	buildInitialVaccinePlanFormValues,
	PREVENTIVE_CATEGORY_OPTIONS,
	vaccinePlanFormSchema,
} from "#/client/features/encounters/models/encounters-safety-forms.model";
import { useAppForm } from "#/client/shared/components/app-form";
import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";

export function useVaccinationPlanSheet() {
	const { merged, permissions, currentStaff } = useEncounterDetailContext();
	const { capabilities, vaccinePlanSheetOpen, setVaccinePlanSheetOpen } =
		useEncounterTabSafetyContext();
	const mutation = useCreateEncounterVaccinePlanMutation();
	const [submitError, setSubmitError] = useState<string | null>(null);

	const { data: activeProducts = [] } = useQuery(
		listPharmacyProductsQuery({ status: "ACTIVE" }),
	);

	const preventiveProducts = useMemo(
		() =>
			activeProducts.filter(
				(product) =>
					product.productCategory === "VACCINE" ||
					product.productCategory === "MEDICATION",
			),
		[activeProducts],
	);

	const { detail, allergyRecords, vaccineBook } = merged;
	const { encounter: encounterRow } = detail;
	const todayIso = getTodayBangkokIsoDate();
	const defaultDueDate = computeSuggestedNextVaccineDate({
		administeredDate: todayIso,
		category: "VACCINE",
		doseSequence: "เข็มที่ 1",
	});

	const form = useAppForm({
		defaultValues: buildInitialVaccinePlanFormValues(defaultDueDate),
		validators: {
			onSubmit: vaccinePlanFormSchema,
		},
		onSubmit: async ({ value }) => {
			if (!capabilities.canPrepareVaccinePlan || mutation.isPending) return;
			setSubmitError(null);
			const actor = resolveEncounterSafetyActor({
				currentStaff,
				permissions,
				fallbackVetId: encounterRow.veterinarianId,
			});
			const productId =
				value.productId && value.productId !== "NONE"
					? Number(value.productId)
					: null;
			try {
				await mutation.mutateAsync({
					encounterId: encounterRow.encounterId,
					...actor,
					payload: {
						petId: encounterRow.petId,
						category: value.category,
						itemName: value.itemName.trim(),
						doseSequence: value.doseSequence.trim() || null,
						targetDiseases: value.targetDiseases.trim(),
						plannedDueDate: value.plannedDueDate,
						earliestValidDate: value.earliestValidDate.trim() || null,
						latestValidDate: value.latestValidDate.trim() || null,
						productId,
					},
				});
				setVaccinePlanSheetOpen(false);
			} catch (error) {
				setSubmitError(
					error instanceof Error
						? error.message
						: "ไม่สามารถสร้างแผนวัคซีนหรือโปรแกรมป้องกันโรคได้ กรุณาลองใหม่อีกครั้ง",
				);
			}
		},
	});

	useEffect(() => {
		if (!vaccinePlanSheetOpen) return;
		setSubmitError(null);
		form.reset(buildInitialVaccinePlanFormValues(defaultDueDate));
	}, [defaultDueDate, form, vaccinePlanSheetOpen]);

	const activeCategory = useStore(form.store, (state) => state.values.category);
	const selectedProductId = useStore(
		form.store,
		(state) => state.values.productId,
	);
	const activeItemName = useStore(form.store, (state) => state.values.itemName);

	const selectedProduct = useMemo(
		() =>
			preventiveProducts.find(
				(product) => String(product.productId) === selectedProductId,
			) ?? null,
		[preventiveProducts, selectedProductId],
	);

	const productSelectOptions = useMemo(() => {
		const sorted = [...preventiveProducts].sort((left, right) => {
			const leftScore =
				inferPreventiveCategoryFromProduct(left) === activeCategory ? 0 : 1;
			const rightScore =
				inferPreventiveCategoryFromProduct(right) === activeCategory ? 0 : 1;
			if (leftScore !== rightScore) {
				return leftScore - rightScore;
			}
			return left.productName.localeCompare(right.productName, "th");
		});
		return [
			{
				value: "NONE",
				label: "ไม่ระบุสินค้าล่วงหน้า (เลือกตอนฉีดจริง)",
			},
			...sorted.map((product) => ({
				value: String(product.productId),
				label: `${product.productName} · คงเหลือ ${formatPharmacyQuantity(product.usableQtyOnHand)} ${product.baseUnit} · ${formatPharmacyStorageConditionLabel(product.storageCondition)}`,
			})),
		];
	}, [activeCategory, preventiveProducts]);

	const safetyWarnings = useMemo(
		() =>
			findMatchingVaccineSafetyWarnings({
				itemName: activeItemName,
				productName: selectedProduct?.productName,
				genericName: selectedProduct?.genericName,
				category: activeCategory,
				allergies: allergyRecords?.allergies ?? [],
				vaccineAlerts: vaccineBook?.safetyAlerts ?? [],
			}),
		[
			activeCategory,
			activeItemName,
			allergyRecords?.allergies,
			selectedProduct?.genericName,
			selectedProduct?.productName,
			vaccineBook?.safetyAlerts,
		],
	);

	const handleProductSelect = (nextProductId: string) => {
		form.setFieldValue("productId", nextProductId);
		if (nextProductId === "NONE") return;
		const matched = preventiveProducts.find(
			(product) => String(product.productId) === nextProductId,
		);
		if (!matched) return;

		form.setFieldValue("category", inferPreventiveCategoryFromProduct(matched));
		const currentItemName = form.getFieldValue("itemName").trim();
		const isPreviousProductName =
			selectedProduct && currentItemName === selectedProduct.productName;
		if (!currentItemName || isPreviousProductName) {
			form.setFieldValue("itemName", matched.productName);
		}
		const currentTargetDiseases = form.getFieldValue("targetDiseases").trim();
		const previousSuggestedDiseases = selectedProduct
			? buildSuggestedTargetDiseasesFromProduct(selectedProduct)
			: "";
		if (
			!currentTargetDiseases ||
			currentTargetDiseases === previousSuggestedDiseases
		) {
			form.setFieldValue(
				"targetDiseases",
				buildSuggestedTargetDiseasesFromProduct(matched),
			);
		}
	};

	const handleOpenChange = (open: boolean) => {
		if (!open && mutation.isPending) return;
		setVaccinePlanSheetOpen(open);
	};

	return {
		formId: "vaccination-plan-form",
		form,
		open: vaccinePlanSheetOpen,
		onOpenChange: handleOpenChange,
		petName: encounterRow.petName,
		petCode: encounterRow.petCode,
		categoryOptions: PREVENTIVE_CATEGORY_OPTIONS,
		productSelectOptions,
		selectedProduct,
		safetyWarnings,
		handleProductSelect,
		isSubmitting: mutation.isPending,
		submitError,
		clearSubmitError: () => setSubmitError(null),
	};
}
