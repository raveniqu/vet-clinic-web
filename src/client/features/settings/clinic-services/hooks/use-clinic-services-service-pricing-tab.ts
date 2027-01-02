import { useCallback } from "react";
import { useClinicServicesDataContext } from "../contexts/clinic-services-data.context";
import {
	useClinicServicesDetailEditActionsContext,
	useClinicServicesDetailEditStateContext,
} from "../contexts/clinic-services-detail-edit-state.context";
import { useClinicServicesSheetContext } from "../contexts/clinic-services-sheet.context";

export function useClinicServicesServicePricingTab() {
	const { catalogsById, pricesByCatalogId, activePriceByCatalogId } =
		useClinicServicesDataContext();
	const { currentView } = useClinicServicesSheetContext();
	const { isPricingRevisionOpen, isDetailFormPending } =
		useClinicServicesDetailEditStateContext();
	const { setIsPricingRevisionOpen } =
		useClinicServicesDetailEditActionsContext();

	const serviceCatalogId =
		currentView?.kind === "service-detail"
			? currentView.serviceCatalogId
			: null;

	const currentService =
		serviceCatalogId !== null
			? (catalogsById.get(serviceCatalogId) ?? null)
			: null;

	const activePrice =
		serviceCatalogId !== null
			? (activePriceByCatalogId.get(serviceCatalogId) ?? null)
			: null;

	const hasPriceHistory =
		serviceCatalogId !== null
			? (pricesByCatalogId.get(serviceCatalogId)?.length ?? 0) > 0
			: false;

	const handleToggleRevisionForm = useCallback(() => {
		setIsPricingRevisionOpen(!isPricingRevisionOpen);
	}, [isPricingRevisionOpen, setIsPricingRevisionOpen]);

	return {
		serviceStatus: currentService?.status ?? null,
		activePrice,
		hasPriceHistory,
		isRevisionFormOpen: isPricingRevisionOpen,
		isPending: isDetailFormPending,
		handleToggleRevisionForm,
	};
}
