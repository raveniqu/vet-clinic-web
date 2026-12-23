import { useStore } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useState } from "react";
import { listServiceCatalogsQuery } from "#/client/caches/core/queries/list-service-catalogs.query";
import { listServicePricesQuery } from "#/client/caches/core/queries/list-service-prices.query";
import { useAdministerEncounterVaccineMutation } from "#/client/caches/encounters/mutates/administer-encounter-vaccine.mutate";
import { listPharmacyProductLotsQuery } from "#/client/caches/pharmacy/queries/list-pharmacy-product-lots.query";
import { listPharmacyProductsQuery } from "#/client/caches/pharmacy/queries/list-pharmacy-products.query";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabSafetyContext } from "#/client/features/encounters/contexts/encounter-tab-safety.context";
import { focusFirstInvalidFormControl } from "#/client/features/encounters/helpers/encounter-tab-medications.helper";
import {
	buildCorePreventiveServiceOptions,
	buildSuggestedTargetDiseasesFromProduct,
	computeSuggestedNextVaccineDate,
	evaluatePharmacyLotsForDate,
	findMatchingVaccineSafetyWarnings,
	formatBahtAmount,
	formatPharmacyQuantity,
	inferPreventiveCategoryFromProduct,
	resolveEncounterSafetyActor,
	suggestCoreServiceCatalogIdForVaccine,
} from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import { useEncounterSheetDiscardGuard } from "#/client/features/encounters/hooks/use-encounter-sheet-discard-guard";
import {
	ADMINISTRATION_ROUTE_OPTIONS,
	buildInitialVaccinationRecordFormValues,
	DOSE_VOLUME_PRESETS,
	INJECTION_SITE_PRESETS,
	PREVENTIVE_CATEGORY_OPTIONS,
	VACCINATION_ENTRY_MODE_OPTIONS,
	VACCINATION_SOURCE_OPTIONS,
	VACCINE_CATEGORY_OPTIONS,
	vaccinationRecordFormSchema,
} from "#/client/features/encounters/models/encounters-safety-forms.model";
import { useAppForm } from "#/client/shared/components/app-form";
import { formatShortThaiDate } from "#/client/shared/helpers/clinical-vaccine-display.helper";
import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";
import type { PetVaccinationSourceDto } from "#/shared/schemas/pets/pet-enums.schema";
import type { PharmacyProductWithStockDto } from "#/shared/schemas/pharmacy/pharmacy-responses.schema";

export function useVaccinationRecordSheet() {
	const { merged, permissions, currentStaff } = useEncounterDetailContext();
	const { capabilities, vaccinationSheetState, setVaccinationSheetOpen } =
		useEncounterTabSafetyContext();
	const mutation = useAdministerEncounterVaccineMutation();
	const [submitError, setSubmitError] = useState<string | null>(null);
	const [productSearchQuery, setProductSearchQuery] = useState("");
	const [productInputDisplay, setProductInputDisplay] = useState("");

	const { data: catalogs = [] } = useQuery(listServiceCatalogsQuery());
	const { data: prices = [] } = useQuery(listServicePricesQuery());
	const { data: activeProducts = [] } = useQuery(
		listPharmacyProductsQuery({ status: "ACTIVE" }),
	);
	const { data: allLots = [] } = useQuery(
		listPharmacyProductLotsQuery({ includeUnavailable: true }),
	);

	const coreServices = useMemo(
		() => buildCorePreventiveServiceOptions({ catalogs, prices }),
		[catalogs, prices],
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
	const { encounter: encounterRow, availableVets } = detail;
	const todayIso = getTodayBangkokIsoDate();

	const serviceSelectOptions = useMemo(
		() =>
			coreServices.map((svc) => ({
				value: String(svc.serviceCatalogId),
				label: `${svc.serviceName} (${formatBahtAmount(svc.unitPrice)})`,
			})),
		[coreServices],
	);

	const vetSelectOptions = useMemo(
		() =>
			availableVets.map((vet) => ({
				value: String(vet.veterinarianId),
				label: vet.fullName,
			})),
		[availableVets],
	);

	const defaultVetId = useMemo(() => {
		const hasEncounterVet = availableVets.some(
			(vet) => vet.veterinarianId === encounterRow.veterinarianId,
		);
		if (hasEncounterVet) return String(encounterRow.veterinarianId);
		return availableVets[0] ? String(availableVets[0].veterinarianId) : "";
	}, [availableVets, encounterRow.veterinarianId]);

	const form = useAppForm({
		defaultValues: buildInitialVaccinationRecordFormValues({
			administeredDate: todayIso,
			responsibleVeterinarianId: defaultVetId,
		}),
		validators: {
			onSubmit: vaccinationRecordFormSchema,
		},
		onSubmitInvalid: () => {
			focusFirstInvalidFormControl();
		},
		onSubmit: async ({ value }) => {
			if (!capabilities.canRecordVaccination || mutation.isPending) return;
			setSubmitError(null);

			const isInventoryMode =
				value.source === "IN_CLINIC" && value.entryMode === "inventory";
			const parsedProductId =
				isInventoryMode && value.productId ? Number(value.productId) : null;
			const parsedLotId =
				isInventoryMode && value.lotId ? Number(value.lotId) : null;
			const parsedQty =
				isInventoryMode && value.qtyDispensed.trim().length > 0
					? Number(value.qtyDispensed)
					: null;

			if (isInventoryMode) {
				if (parsedProductId === null || parsedLotId === null) {
					setSubmitError(
						"กรุณาเลือกสินค้าและล็อตจากคลังยา หรือสลับไปกรอกข้อมูลเองกรณีไม่มีในรายการ",
					);
					focusFirstInvalidFormControl();
					return;
				}
				const targetLots = evaluatePharmacyLotsForDate({
					lots: allLots,
					productId: parsedProductId,
					asOfDate: value.administeredDate || todayIso,
				});
				const matchedLot = targetLots.find((lot) => lot.lotId === parsedLotId);
				if (!matchedLot?.isUsable) {
					setSubmitError("ล็อตสินค้าที่เลือกไม่พร้อมใช้งาน ณ วันที่ฉีด กรุณาเลือกล็อตใหม่");
					focusFirstInvalidFormControl();
					return;
				}
				if (
					parsedQty === null ||
					!Number.isFinite(parsedQty) ||
					parsedQty <= 0 ||
					parsedQty > matchedLot.qtyOnHand
				) {
					setSubmitError(
						`จำนวนที่เบิกใช้ต้องมากกว่า 0 และไม่เกินยอดคงเหลือในล็อต (${formatPharmacyQuantity(matchedLot.qtyOnHand)} ${matchedLot.baseUnit})`,
					);
					focusFirstInvalidFormControl();
					return;
				}
			}

			const selectedInventoryProduct =
				parsedProductId !== null
					? (preventiveProducts.find(
							(product) => product.productId === parsedProductId,
						) ?? null)
					: null;
			const selectedInventoryLot =
				parsedLotId !== null
					? (allLots.find((lot) => lot.lotId === parsedLotId) ?? null)
					: null;

			const actor = resolveEncounterSafetyActor({
				currentStaff,
				permissions,
				fallbackVetId: encounterRow.veterinarianId,
			});

			const serviceCatalogId =
				value.source === "IN_CLINIC" && value.serviceCatalogId
					? Number(value.serviceCatalogId)
					: null;
			const responsibleVeterinarianId =
				value.source === "IN_CLINIC" && value.responsibleVeterinarianId
					? Number(value.responsibleVeterinarianId)
					: null;

			try {
				await mutation.mutateAsync({
					encounterId: encounterRow.encounterId,
					...actor,
					payload: {
						petId: encounterRow.petId,
						fulfilledPlanId:
							vaccinationSheetState.mode === "FULFILL_PLAN" &&
							vaccinationSheetState.planTarget
								? vaccinationSheetState.planTarget.planId
								: null,
						category: value.category,
						itemName: value.itemName.trim(),
						vaccineCategory:
							value.category === "VACCINE" && value.vaccineCategory
								? value.vaccineCategory
								: null,
						targetDiseases: value.targetDiseases.trim(),
						administeredDate: value.administeredDate,
						source: value.source,
						serviceCatalogId,
						productId: isInventoryMode ? parsedProductId : null,
						lotId: isInventoryMode ? parsedLotId : null,
						qtyDispensed: isInventoryMode ? parsedQty : null,
						lotNumber: isInventoryMode
							? (selectedInventoryLot?.lotNumber ?? null)
							: value.lotNumber.trim() || null,
						expiryDate: isInventoryMode
							? (selectedInventoryLot?.expiryDate ?? null)
							: value.expiryDate.trim() || null,
						manufacturer: isInventoryMode
							? (selectedInventoryProduct?.manufacturerName ??
								(value.manufacturer.trim() || null))
							: value.manufacturer.trim() || null,
						doseVolume: value.doseVolume.trim() || null,
						route: value.route ? value.route : null,
						injectionSite: value.injectionSite.trim() || null,
						responsibleVeterinarianId,
						externalClinicName:
							value.source === "IN_CLINIC"
								? null
								: value.externalClinicName.trim() || null,
						externalVetName:
							value.source === "IN_CLINIC"
								? null
								: value.externalVetName.trim() || null,
						nextDueDate: value.nextDueDate.trim() || null,
						createNextPlan: value.createNextPlan,
						nextPlanDoseSequence:
							value.createNextPlan && value.nextPlanDoseSequence.trim()
								? value.nextPlanDoseSequence.trim()
								: null,
						notes: value.notes.trim() || null,
					},
				});
				setVaccinationSheetOpen(false);
			} catch (error) {
				setSubmitError(
					error instanceof Error
						? error.message
						: "ไม่สามารถบันทึกประวัติวัคซีนหรือการป้องกันโรคได้ กรุณาลองใหม่อีกครั้ง",
				);
			}
		},
	});

	useEffect(() => {
		if (!vaccinationSheetState.open) return;
		setSubmitError(null);
		setProductSearchQuery("");
		const target = vaccinationSheetState.planTarget;

		if (vaccinationSheetState.mode === "FULFILL_PLAN" && target) {
			const suggestedServiceId = suggestCoreServiceCatalogIdForVaccine({
				services: coreServices,
				category: target.category,
				itemName: target.itemName,
			});
			const suggestedNextDate = computeSuggestedNextVaccineDate({
				administeredDate: todayIso,
				category: target.category,
				doseSequence: target.doseSequence,
			});

			const prelinkedProduct =
				target.productId !== null
					? (preventiveProducts.find(
							(product) => product.productId === target.productId,
						) ?? null)
					: null;
			const evaluatedLots = prelinkedProduct
				? evaluatePharmacyLotsForDate({
						lots: allLots,
						productId: prelinkedProduct.productId,
						asOfDate: todayIso,
					})
				: [];
			const recommendedLot = evaluatedLots.find((lot) => lot.isUsable) ?? null;

			const canPreselectInventory =
				prelinkedProduct !== null && recommendedLot !== null;
			setProductInputDisplay(
				canPreselectInventory ? prelinkedProduct.productName : "",
			);

			form.reset(
				buildInitialVaccinationRecordFormValues({
					category: target.category,
					entryMode:
						target.productId !== null && !canPreselectInventory
							? "manual"
							: "inventory",
					productId: canPreselectInventory
						? String(prelinkedProduct.productId)
						: "",
					lotId: canPreselectInventory ? String(recommendedLot.lotId) : "",
					qtyDispensed:
						canPreselectInventory && recommendedLot.qtyOnHand < 1
							? String(recommendedLot.qtyOnHand)
							: "1",
					itemName: target.itemName,
					targetDiseases: target.targetDiseases,
					administeredDate: todayIso,
					serviceCatalogId: suggestedServiceId,
					lotNumber: canPreselectInventory ? recommendedLot.lotNumber : "",
					expiryDate: canPreselectInventory
						? (recommendedLot.expiryDate ?? "")
						: "",
					manufacturer: canPreselectInventory
						? (prelinkedProduct.manufacturerName ?? "")
						: "",
					responsibleVeterinarianId: defaultVetId,
					nextDueDate: suggestedNextDate,
					createNextPlan: true,
					nextPlanDoseSequence: "เข็มกระตุ้นรอบถัดไป",
				}),
			);
			return;
		}

		const fallbackServiceId = suggestCoreServiceCatalogIdForVaccine({
			services: coreServices,
			category: "VACCINE",
			itemName: "",
		});
		setProductInputDisplay("");
		form.reset(
			buildInitialVaccinationRecordFormValues({
				entryMode: "inventory",
				administeredDate: todayIso,
				serviceCatalogId: fallbackServiceId,
				responsibleVeterinarianId: defaultVetId,
			}),
		);
	}, [
		allLots,
		coreServices,
		defaultVetId,
		form,
		preventiveProducts,
		todayIso,
		vaccinationSheetState.mode,
		vaccinationSheetState.open,
		vaccinationSheetState.planTarget,
	]);

	const activeSource = useStore(form.store, (state) => state.values.source);
	const activeEntryMode = useStore(
		form.store,
		(state) => state.values.entryMode,
	);
	const activeCategory = useStore(form.store, (state) => state.values.category);
	const activeProductId = useStore(
		form.store,
		(state) => state.values.productId,
	);
	const activeLotId = useStore(form.store, (state) => state.values.lotId);
	const activeQtyDispensed = useStore(
		form.store,
		(state) => state.values.qtyDispensed,
	);
	const activeAdministeredDate = useStore(
		form.store,
		(state) => state.values.administeredDate,
	);
	const activeItemName = useStore(form.store, (state) => state.values.itemName);
	const createNextPlan = useStore(
		form.store,
		(state) => state.values.createNextPlan,
	);
	const selectedServiceId = useStore(
		form.store,
		(state) => state.values.serviceCatalogId,
	);

	const selectedCoreService = useMemo(
		() =>
			coreServices.find(
				(svc) => String(svc.serviceCatalogId) === selectedServiceId,
			) ?? null,
		[coreServices, selectedServiceId],
	);

	const isDirty = useStore(form.store, (state) => state.isDirty);

	const selectedProduct = useMemo(
		() =>
			preventiveProducts.find(
				(product) => String(product.productId) === activeProductId,
			) ?? null,
		[activeProductId, preventiveProducts],
	);

	const preventiveProductOptions = useMemo(
		() =>
			[...preventiveProducts].sort((left, right) => {
				const leftScore =
					inferPreventiveCategoryFromProduct(left) === activeCategory ? 0 : 1;
				const rightScore =
					inferPreventiveCategoryFromProduct(right) === activeCategory ? 0 : 1;
				if (leftScore !== rightScore) {
					return leftScore - rightScore;
				}
				return left.productName.localeCompare(right.productName, "th");
			}),
		[activeCategory, preventiveProducts],
	);

	const filteredProductOptions = useMemo(() => {
		const keyword = productSearchQuery.trim().toLowerCase();
		if (!keyword) return preventiveProductOptions;
		return preventiveProductOptions.filter((product) => {
			const haystack =
				`${product.productName} ${product.genericName ?? ""} ${product.productCode} ${product.manufacturerName ?? ""}`.toLowerCase();
			return haystack.includes(keyword);
		});
	}, [preventiveProductOptions, productSearchQuery]);

	const evaluatedLots = useMemo(() => {
		if (!selectedProduct) return [];
		return evaluatePharmacyLotsForDate({
			lots: allLots,
			productId: selectedProduct.productId,
			asOfDate: activeAdministeredDate || todayIso,
		});
	}, [activeAdministeredDate, allLots, selectedProduct, todayIso]);

	const hasUsableLotForSelectedProduct = useMemo(
		() => evaluatedLots.some((lot) => lot.isUsable),
		[evaluatedLots],
	);

	const lotSelectOptions = useMemo(
		() =>
			evaluatedLots.map((lot) => ({
				value: String(lot.lotId),
				label: lot.isUsable
					? `ล็อต ${lot.lotNumber} · คงเหลือ ${formatPharmacyQuantity(lot.qtyOnHand)} ${lot.baseUnit} · หมดอายุ ${formatShortThaiDate(lot.expiryDate)}${lot.isFefoRecommended ? " [แนะนำให้ใช้ก่อน]" : ""}`
					: `ล็อต ${lot.lotNumber} · ${lot.unavailableReason ?? "ไม่พร้อมใช้งาน"} · หมดอายุ ${formatShortThaiDate(lot.expiryDate)}`,
				disabled: !lot.isUsable,
			})),
		[evaluatedLots],
	);

	const selectedLot = useMemo(
		() =>
			evaluatedLots.find((lot) => String(lot.lotId) === activeLotId) ?? null,
		[activeLotId, evaluatedLots],
	);

	// Re-pick FEFO lot cleanly if user backdates administeredDate past current lot expiry
	useEffect(() => {
		if (
			activeSource !== "IN_CLINIC" ||
			activeEntryMode !== "inventory" ||
			!selectedProduct
		) {
			return;
		}
		const currentStillUsable = evaluatedLots.some(
			(lot) => String(lot.lotId) === activeLotId && lot.isUsable,
		);
		if (currentStillUsable) return;
		const nextFefo = evaluatedLots.find((lot) => lot.isUsable) ?? null;
		form.setFieldValue("lotId", nextFefo ? String(nextFefo.lotId) : "");
		form.setFieldValue("lotNumber", nextFefo ? nextFefo.lotNumber : "");
		form.setFieldValue("expiryDate", nextFefo?.expiryDate ?? "");
	}, [
		activeEntryMode,
		activeLotId,
		activeSource,
		evaluatedLots,
		form,
		selectedProduct,
	]);

	const parsedQtyDispensed = useMemo(() => {
		if (activeQtyDispensed.trim().length === 0) return null;
		const parsed = Number(activeQtyDispensed);
		if (!Number.isFinite(parsed) || parsed <= 0) return null;
		return Math.round(parsed * 1000) / 1000;
	}, [activeQtyDispensed]);

	const qtyExceedsStock = Boolean(
		selectedLot &&
			parsedQtyDispensed !== null &&
			parsedQtyDispensed > selectedLot.qtyOnHand,
	);

	const projectedRemainingQty =
		selectedLot && parsedQtyDispensed !== null && !qtyExceedsStock
			? Math.round((selectedLot.qtyOnHand - parsedQtyDispensed) * 1000) / 1000
			: null;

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

	const handleProductChange = useCallback(
		(nextProductId: string) => {
			setSubmitError(null);
			form.setFieldValue("productId", nextProductId);
			const matched = preventiveProducts.find(
				(product) => String(product.productId) === nextProductId,
			);
			if (!matched) {
				setProductInputDisplay("");
				form.setFieldValue("lotId", "");
				form.setFieldValue("lotNumber", "");
				form.setFieldValue("expiryDate", "");
				return;
			}
			setProductInputDisplay(matched.productName);
			setProductSearchQuery("");

			const asOfDate = form.getFieldValue("administeredDate") || todayIso;
			const nextLots = evaluatePharmacyLotsForDate({
				lots: allLots,
				productId: matched.productId,
				asOfDate,
			});
			const fefoLot = nextLots.find((lot) => lot.isUsable) ?? null;
			const inferredCategory = inferPreventiveCategoryFromProduct(matched);

			form.setFieldValue("category", inferredCategory);
			form.setFieldValue("lotId", fefoLot ? String(fefoLot.lotId) : "");
			form.setFieldValue("lotNumber", fefoLot ? fefoLot.lotNumber : "");
			form.setFieldValue("expiryDate", fefoLot?.expiryDate ?? "");
			form.setFieldValue("manufacturer", matched.manufacturerName ?? "");
			form.setFieldValue(
				"qtyDispensed",
				fefoLot && fefoLot.qtyOnHand < 1 ? String(fefoLot.qtyOnHand) : "1",
			);

			const isFulfill = vaccinationSheetState.mode === "FULFILL_PLAN";
			const currentItemName = form.getFieldValue("itemName").trim();
			const wasPreviousProductName =
				selectedProduct && currentItemName === selectedProduct.productName;
			if (!isFulfill || !currentItemName || wasPreviousProductName) {
				form.setFieldValue("itemName", matched.productName);
			}

			const currentDiseases = form.getFieldValue("targetDiseases").trim();
			const previousDiseases = selectedProduct
				? buildSuggestedTargetDiseasesFromProduct(selectedProduct)
				: "";
			if (!currentDiseases || currentDiseases === previousDiseases) {
				form.setFieldValue(
					"targetDiseases",
					buildSuggestedTargetDiseasesFromProduct(matched),
				);
			}

			form.setFieldValue(
				"doseVolume",
				matched.productCategory === "VACCINE"
					? "1.0 mL"
					: `1 ${matched.baseUnit}`,
			);
			form.setFieldValue(
				"route",
				inferredCategory === "VACCINE" ? "SUBCUTANEOUS" : "ORAL",
			);
			form.setFieldValue(
				"vaccineCategory",
				inferredCategory === "VACCINE" ? "CORE" : "",
			);

			const suggestedService = suggestCoreServiceCatalogIdForVaccine({
				services: coreServices,
				category: inferredCategory,
				itemName: matched.productName,
			});
			if (suggestedService) {
				form.setFieldValue("serviceCatalogId", suggestedService);
			}
		},
		[
			allLots,
			coreServices,
			form,
			preventiveProducts,
			selectedProduct,
			todayIso,
			vaccinationSheetState.mode,
		],
	);

	const handleLotChange = useCallback(
		(nextLotId: string) => {
			setSubmitError(null);
			form.setFieldValue("lotId", nextLotId);
			const matchedLot = evaluatedLots.find(
				(lot) => String(lot.lotId) === nextLotId,
			);
			if (!matchedLot) return;
			form.setFieldValue("lotNumber", matchedLot.lotNumber);
			form.setFieldValue("expiryDate", matchedLot.expiryDate ?? "");
		},
		[evaluatedLots, form],
	);

	const switchEntryMode = useCallback(
		(nextMode: "inventory" | "manual") => {
			setSubmitError(null);
			form.setFieldValue("entryMode", nextMode);
			if (nextMode === "manual") {
				setProductInputDisplay("");
				setProductSearchQuery("");
				form.setFieldValue("productId", "");
				form.setFieldValue("lotId", "");
				form.setFieldValue("qtyDispensed", "");
				return;
			}
			form.setFieldValue("qtyDispensed", "1");
			const targetProductId = vaccinationSheetState.planTarget?.productId;
			if (targetProductId) {
				const targetProduct = preventiveProducts.find(
					(product) =>
						product.productId === targetProductId &&
						product.usableQtyOnHand > 0,
				);
				if (targetProduct) {
					handleProductChange(String(targetProduct.productId));
				}
			}
		},
		[
			form,
			handleProductChange,
			preventiveProducts,
			vaccinationSheetState.planTarget?.productId,
		],
	);

	const selectProductOption = useCallback(
		(product: PharmacyProductWithStockDto | null) => {
			if (!product) {
				handleProductChange("");
				return;
			}
			if (product.usableQtyOnHand <= 0) return;
			handleProductChange(String(product.productId));
		},
		[handleProductChange],
	);

	const handleSourceChange = useCallback(
		(nextSource: PetVaccinationSourceDto) => {
			setSubmitError(null);
			form.setFieldValue("source", nextSource);
			if (nextSource !== "IN_CLINIC") {
				setProductInputDisplay("");
				setProductSearchQuery("");
				form.setFieldValue("productId", "");
				form.setFieldValue("lotId", "");
				form.setFieldValue("qtyDispensed", "");
			}
		},
		[form],
	);

	const handleClose = useCallback(() => {
		setVaccinationSheetOpen(false);
	}, [setVaccinationSheetOpen]);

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
		formId: "vaccination-record-form",
		form,
		open: vaccinationSheetState.open,
		onOpenChange: handleSheetOpenChange,
		requestClose,
		isDiscardDialogOpen,
		setIsDiscardDialogOpen,
		confirmDiscardAndClose,
		isFulfillPlanMode: vaccinationSheetState.mode === "FULFILL_PLAN",
		planTarget: vaccinationSheetState.planTarget,
		petName: encounterRow.petName,
		petCode: encounterRow.petCode,
		activeSource,
		activeEntryMode,
		activeCategory,
		createNextPlan,
		selectedCoreService,
		selectedProduct,
		selectedLot,
		hasUsableLotForSelectedProduct,
		parsedQtyDispensed,
		qtyExceedsStock,
		projectedRemainingQty,
		safetyWarnings,
		mustAssignSupervisingVet: permissions.mustAssignSupervisingVetForVaccine,
		categoryOptions: PREVENTIVE_CATEGORY_OPTIONS,
		entryModeOptions: VACCINATION_ENTRY_MODE_OPTIONS,
		sourceOptions: VACCINATION_SOURCE_OPTIONS,
		vaccineCategoryOptions: VACCINE_CATEGORY_OPTIONS,
		routeOptions: ADMINISTRATION_ROUTE_OPTIONS,
		doseVolumePresets: DOSE_VOLUME_PRESETS,
		injectionSitePresets: INJECTION_SITE_PRESETS,
		preventiveProductOptions,
		filteredProductOptions,
		productInputDisplay,
		setProductInputDisplay,
		setProductSearchQuery,
		selectProductOption,
		serviceSelectOptions,
		vetSelectOptions,
		lotSelectOptions,
		handleProductChange,
		handleLotChange,
		switchEntryMode,
		handleSourceChange,
		isSubmitting: mutation.isPending,
		submitError,
		clearSubmitError: () => setSubmitError(null),
	};
}
