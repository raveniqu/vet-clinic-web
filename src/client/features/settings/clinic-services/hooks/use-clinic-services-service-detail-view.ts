import { useCallback } from "react";
import { useClinicServicesDataContext } from "../contexts/clinic-services-data.context";
import { useClinicServicesSheetContext } from "../contexts/clinic-services-sheet.context";
import type { ClinicServiceDetailTab } from "../models/clinic-services.model";

function isClinicServiceDetailTab(
	value: string,
): value is ClinicServiceDetailTab {
	return value === "details" || value === "pricing";
}

export function useClinicServicesServiceDetailView() {
	const { categoriesById, catalogsById, activePriceByCatalogId } =
		useClinicServicesDataContext();
	const { currentView, activeServiceTab, setActiveServiceTab } =
		useClinicServicesSheetContext();

	const serviceCatalogId =
		currentView?.kind === "service-detail"
			? currentView.serviceCatalogId
			: null;

	const service =
		serviceCatalogId !== null
			? (catalogsById.get(serviceCatalogId) ?? null)
			: null;

	const category = service
		? (categoriesById.get(service.serviceCategoryId) ?? null)
		: null;

	const parentCategory =
		category && category.parentCategoryId !== null
			? (categoriesById.get(category.parentCategoryId) ?? null)
			: null;

	const activePrice = service
		? (activePriceByCatalogId.get(service.serviceCatalogId) ?? null)
		: null;

	const handleTabChange = useCallback(
		(nextValue: string) => {
			if (!isClinicServiceDetailTab(nextValue)) return;
			setActiveServiceTab(nextValue);
		},
		[setActiveServiceTab],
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
