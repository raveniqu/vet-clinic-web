import { useCallback, useMemo } from "react";
import { useClinicServicesBrowserContext } from "../contexts/clinic-services-browser.context";
import { resolveEffectiveActivePrice } from "../helpers/clinic-services-price.helper";

export function useClinicServicesServicePricingTab() {
	const {
		currentView,
		catalogs,
		prices,
		isPricingRevisionOpen,
		setIsPricingRevisionOpen,
		isDetailFormPending,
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

	const activePrice = useMemo(
		() =>
			serviceCatalogId !== null
				? resolveEffectiveActivePrice(serviceCatalogId, prices)
				: null,
		[prices, serviceCatalogId],
	);

	const hasPriceHistory = useMemo(
		() =>
			serviceCatalogId !== null
				? prices.some((p) => p.serviceCatalogId === serviceCatalogId)
				: false,
		[prices, serviceCatalogId],
	);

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
