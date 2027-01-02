import { useCallback, useMemo } from "react";
import { useClinicServicesBrowserContext } from "../contexts/clinic-services-browser.context";
import { resolveEffectiveActivePrice } from "../helpers/clinic-services-price.helper";
import {
	CLINIC_SERVICE_CATEGORY_FORM_ID,
	CLINIC_SERVICE_EDIT_FORM_ID,
	CLINIC_SERVICE_PRICE_FORM_ID,
} from "../models/clinic-services.model";

export function useClinicServicesDetailFooter() {
	const {
		currentView,
		canGoBack,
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
		requestNavigateBackInSheet,
	} = useClinicServicesBrowserContext();

	const serviceCatalogId =
		currentView?.kind === "service-detail"
			? currentView.serviceCatalogId
			: null;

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

	const handleCancelPricingRevision = useCallback(() => {
		setIsPricingRevisionOpen(false);
	}, [setIsPricingRevisionOpen]);

	const handleStartDetailEdit = useCallback(() => {
		setIsDetailFormEditing(true);
	}, [setIsDetailFormEditing]);

	const editFormId =
		currentView?.kind === "service-detail" && activeServiceTab === "details"
			? CLINIC_SERVICE_EDIT_FORM_ID
			: null;

	return {
		viewKind: currentView?.kind ?? null,
		canGoBack,
		activeServiceTab,
		isDetailFormDirty,
		isDetailFormPending,
		isDetailFormEditing,
		isPricingRevisionOpen,
		canActivateService,
		pricingSubmitLabel: hasPriceHistory ? "บันทึกราคาใหม่" : "บันทึกราคา",
		categoryFormId: CLINIC_SERVICE_CATEGORY_FORM_ID,
		editFormId,
		servicePriceFormId: CLINIC_SERVICE_PRICE_FORM_ID,
		handleBack: requestNavigateBackInSheet,
		handleCancelCategoryForm: requestNavigateBackInSheet,
		handleStartDetailEdit,
		handleCancelDetailEdit: requestCancelDetailEdit,
		handleCancelPricingRevision,
	};
}
