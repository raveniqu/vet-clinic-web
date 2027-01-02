import { useCallback, useMemo } from "react";
import { useUpdateServiceCatalogMutation } from "#/client/caches/core/mutates/update-service-catalog.mutate";
import { useClinicServicesBrowserContext } from "../contexts/clinic-services-browser.context";
import { useClinicServicesCreateFormContext } from "../contexts/clinic-services-create-form.context";
import { buildActivateServiceCatalogPayload } from "../helpers/clinic-services.helper";
import { resolveEffectiveActivePrice } from "../helpers/clinic-services-price.helper";
import {
	CLINIC_SERVICE_CATEGORY_FORM_ID,
	CLINIC_SERVICE_EDIT_FORM_ID,
	CLINIC_SERVICE_PRICE_FORM_ID,
} from "../models/clinic-services.model";

export function useClinicServicesDetailFooter() {
	const {
		currentView,
		categories,
		catalogs,
		prices,
		activeServiceTab,
		isDetailFormDirty,
		isDetailFormPending,
		isDetailFormEditing,
		setIsDetailFormEditing,
		isPricingRevisionOpen,
		setIsPricingRevisionOpen,
		requestCancelDetailEdit,
		openEditCategorySheet,
		openDeleteCategoryDialog,
		requestNavigateBackInSheet,
		handleSheetOpenChange,
	} = useClinicServicesBrowserContext();
	const { openCreateSheet } = useClinicServicesCreateFormContext();
	const updateCatalogMutation = useUpdateServiceCatalogMutation();

	const categoryId =
		currentView?.kind === "category-services" ||
		currentView?.kind === "category-edit"
			? currentView.categoryId
			: null;
	const serviceCatalogId =
		currentView?.kind === "service-detail"
			? currentView.serviceCatalogId
			: null;

	const currentCategory = useMemo(
		() =>
			categoryId !== null
				? (categories.find((cat) => cat.serviceCategoryId === categoryId) ??
					null)
				: null,
		[categories, categoryId],
	);

	const linkedServiceCount = useMemo(() => {
		if (categoryId === null) return 0;
		return catalogs.filter((srv) => srv.serviceCategoryId === categoryId)
			.length;
	}, [catalogs, categoryId]);

	const canShowDeleteCategory =
		currentCategory?.isCustom === true &&
		(currentView?.kind === "category-services" ||
			(currentView?.kind === "category-edit" && !isDetailFormEditing));
	const isDeleteCategoryDisabled = linkedServiceCount > 0;
	const deleteCategoryDisabledReason = isDeleteCategoryDisabled
		? `ไม่สามารถลบได้ เนื่องจากมีรายการบริการผูกอยู่ ${linkedServiceCount} รายการ`
		: undefined;

	const currentService = useMemo(
		() =>
			serviceCatalogId !== null
				? (catalogs.find((srv) => srv.serviceCatalogId === serviceCatalogId) ??
					null)
				: null,
		[catalogs, serviceCatalogId],
	);

	const hasPriceHistory =
		serviceCatalogId !== null
			? prices.some((p) => p.serviceCatalogId === serviceCatalogId)
			: false;
	const hasActivePrice =
		serviceCatalogId !== null
			? resolveEffectiveActivePrice(serviceCatalogId, prices) !== null
			: false;
	const canActivateService =
		currentService !== null &&
		currentService.status !== "ACTIVE" &&
		hasActivePrice;

	const handleEditCategory = useCallback(() => {
		if (categoryId === null) return;
		openEditCategorySheet(categoryId);
	}, [categoryId, openEditCategorySheet]);

	const handleRequestDeleteCategory = useCallback(() => {
		if (categoryId === null || !currentCategory?.isCustom) return;
		openDeleteCategoryDialog(categoryId);
	}, [categoryId, currentCategory?.isCustom, openDeleteCategoryDialog]);

	const handleAddServiceInCategory = useCallback(() => {
		if (categoryId === null) return;
		openCreateSheet(categoryId);
	}, [categoryId, openCreateSheet]);

	const handleOpenPricingRevision = useCallback(() => {
		setIsPricingRevisionOpen(true);
	}, [setIsPricingRevisionOpen]);

	const handleCancelPricingRevision = useCallback(() => {
		setIsPricingRevisionOpen(false);
	}, [setIsPricingRevisionOpen]);

	const handleActivateService = useCallback(async () => {
		if (!currentService || currentService.status === "ACTIVE") return;
		await updateCatalogMutation.mutateAsync(
			buildActivateServiceCatalogPayload(currentService),
		);
	}, [currentService, updateCatalogMutation]);

	const handleStartDetailEdit = useCallback(() => {
		setIsDetailFormEditing(true);
	}, [setIsDetailFormEditing]);

	const handleClose = useCallback(() => {
		handleSheetOpenChange(false);
	}, [handleSheetOpenChange]);

	const editFormId =
		currentView?.kind === "category-edit"
			? CLINIC_SERVICE_CATEGORY_FORM_ID
			: currentView?.kind === "service-detail" && activeServiceTab === "details"
				? CLINIC_SERVICE_EDIT_FORM_ID
				: null;

	return {
		viewKind: currentView?.kind ?? null,
		activeServiceTab,
		isDetailFormDirty,
		isDetailFormPending,
		isDetailFormEditing,
		isPricingRevisionOpen,
		canShowDeleteCategory,
		isDeleteCategoryDisabled,
		deleteCategoryDisabledReason,
		canActivateService,
		isActivatingService: updateCatalogMutation.isPending,
		pricingActionLabel: hasPriceHistory ? "ปรับราคาใหม่" : "กำหนดราคา",
		pricingSubmitLabel: hasPriceHistory ? "บันทึกราคาใหม่" : "บันทึกราคา",
		categoryFormId: CLINIC_SERVICE_CATEGORY_FORM_ID,
		editFormId,
		servicePriceFormId: CLINIC_SERVICE_PRICE_FORM_ID,
		handleEditCategory,
		handleRequestDeleteCategory,
		handleAddServiceInCategory,
		handleCancelCategoryForm: requestNavigateBackInSheet,
		handleStartDetailEdit,
		handleCancelDetailEdit: requestCancelDetailEdit,
		handleOpenPricingRevision,
		handleCancelPricingRevision,
		handleActivateService,
		handleClose,
	};
}
