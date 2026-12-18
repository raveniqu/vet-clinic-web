import { useCallback, useMemo } from "react";
import { useClinicServicesBrowserContext } from "../contexts/clinic-services-browser.context";
import { resolveEffectiveActivePrice } from "../helpers/clinic-services-price.helper";
import type { ClinicServiceDetailTab } from "../models/clinic-services.model";

function isClinicServiceDetailTab(
	value: string,
): value is ClinicServiceDetailTab {
	return value === "details" || value === "pricing";
}

export function useClinicServicesServiceDetailView() {
	const {
		currentView,
		categories,
		catalogs,
		prices,
		activeServiceTab,
		setActiveServiceTab,
		setIsDetailFormDirty,
	} = useClinicServicesBrowserContext();

	const serviceCatalogId =
		currentView?.kind === "service-detail"
			? currentView.serviceCatalogId
			: null;

	const service = useMemo(
		() =>
			serviceCatalogId !== null
				? (catalogs.find((srv) => srv.serviceCatalogId === serviceCatalogId) ??
					null)
				: null,
		[catalogs, serviceCatalogId],
	);

	const category = useMemo(
		() =>
			service
				? (categories.find(
						(cat) => cat.serviceCategoryId === service.serviceCategoryId,
					) ?? null)
				: null,
		[categories, service],
	);

	const parentCategory = useMemo(
		() =>
			category && category.parentCategoryId !== null
				? (categories.find(
						(cat) => cat.serviceCategoryId === category.parentCategoryId,
					) ?? null)
				: null,
		[categories, category],
	);

	const activePrice = useMemo(
		() =>
			service
				? resolveEffectiveActivePrice(service.serviceCatalogId, prices)
				: null,
		[prices, service],
	);

	const handleTabChange = useCallback(
		(nextValue: string) => {
			if (!isClinicServiceDetailTab(nextValue)) return;
			setIsDetailFormDirty(false);
			setActiveServiceTab(nextValue);
		},
		[setActiveServiceTab, setIsDetailFormDirty],
	);

	return {
		service,
		category,
		parentCategory,
		activePrice,
		activeServiceTab,
		handleTabChange,
	};
}
