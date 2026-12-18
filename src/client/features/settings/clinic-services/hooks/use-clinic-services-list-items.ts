import { useCallback, useMemo } from "react";
import { useClinicServicesBrowserContext } from "../contexts/clinic-services-browser.context";
import { useClinicServicesCreateFormContext } from "../contexts/clinic-services-create-form.context";

export function useClinicServicesListItems() {
	const {
		categories,
		catalogs,
		browserData,
		searchQuery,
		statusFilter,
		setSearchQuery,
		setStatusFilter,
		openCategorySheet,
		openServiceDirect,
	} = useClinicServicesBrowserContext();
	const { openCreateSheet } = useClinicServicesCreateFormContext();

	const hasActiveFilters =
		searchQuery.trim().length > 0 || statusFilter !== "ALL";

	const totalActiveCategoriesCount = useMemo(
		() => categories.filter((cat) => cat.status === "ACTIVE").length,
		[categories],
	);

	const totalCatalogsCount = catalogs.length;

	const handleOpenCategory = useCallback(
		(categoryId: number) => {
			openCategorySheet(categoryId);
		},
		[openCategorySheet],
	);

	const handleOpenService = useCallback(
		(serviceCatalogId: number) => {
			openServiceDirect(serviceCatalogId, "details");
		},
		[openServiceDirect],
	);

	const handleOpenCreateService = useCallback(() => {
		openCreateSheet();
	}, [openCreateSheet]);

	const handleResetFilters = useCallback(() => {
		setSearchQuery("");
		setStatusFilter("ALL");
	}, [setSearchQuery, setStatusFilter]);

	return {
		rootNodes: browserData.rootNodes,
		serviceHits: browserData.serviceHits,
		isSearching: browserData.isSearching,
		hasActiveFilters,
		totalActiveCategoriesCount,
		totalCatalogsCount,
		handleOpenCategory,
		handleOpenService,
		handleOpenCreateService,
		handleResetFilters,
	};
}
