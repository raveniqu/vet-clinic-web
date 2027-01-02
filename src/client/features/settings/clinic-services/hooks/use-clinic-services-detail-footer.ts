import { useCallback } from "react";
import { useClinicServicesDataContext } from "../contexts/clinic-services-data.context";
import {
	useClinicServicesDetailEditActionsContext,
	useClinicServicesDetailEditStateContext,
} from "../contexts/clinic-services-detail-edit-state.context";
import { useClinicServicesSheetContext } from "../contexts/clinic-services-sheet.context";
import {
	CLINIC_SERVICE_EDIT_FORM_ID,
	CLINIC_SERVICE_PRICE_FORM_ID,
} from "../models/clinic-services.model";

export function useClinicServicesDetailFooter() {
	const { catalogsById, pricesByCatalogId, activePriceByCatalogId } =
		useClinicServicesDataContext();
	const {
		currentView,
		canGoBack,
		activeServiceTab,
		requestCancelDetailEdit,
		requestNavigateBackInSheet,
	} = useClinicServicesSheetContext();
	const {
		isDetailFormDirty,
		isDetailFormPending,
		isDetailFormEditing,
		isPricingRevisionOpen,
	} = useClinicServicesDetailEditStateContext();
	const { setIsDetailFormEditing, setIsPricingRevisionOpen } =
		useClinicServicesDetailEditActionsContext();

	const serviceCatalogId =
		currentView?.kind === "service-detail"
			? currentView.serviceCatalogId
			: null;

	const currentService =
		serviceCatalogId !== null
			? (catalogsById.get(serviceCatalogId) ?? null)
			: null;

	const hasPriceHistory =
		serviceCatalogId !== null
			? (pricesByCatalogId.get(serviceCatalogId)?.length ?? 0) > 0
			: false;
	const hasActivePrice =
		serviceCatalogId !== null && activePriceByCatalogId.has(serviceCatalogId);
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
		editFormId,
		servicePriceFormId: CLINIC_SERVICE_PRICE_FORM_ID,
		handleBack: requestNavigateBackInSheet,
		handleStartDetailEdit,
		handleCancelDetailEdit: requestCancelDetailEdit,
		handleCancelPricingRevision,
	};
}
