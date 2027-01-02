import type { ChangeEvent } from "react";
import { useCallback, useRef } from "react";
import { useClinicServicesDataContext } from "../contexts/clinic-services-data.context";
import { useClinicServicesFilterContext } from "../contexts/clinic-services-filter.context";
import type { ClinicServiceStatusFilter } from "../models/clinic-services.model";
import { SERVICE_STATUS_FILTER_OPTIONS } from "../models/clinic-services.model";

function isClinicServiceStatusFilter(
	value: string,
): value is ClinicServiceStatusFilter {
	return value === "ALL" || value === "ACTIVE" || value === "INACTIVE_OR_DRAFT";
}

export function useClinicServicesSearchInput() {
	const { categories, catalogs } = useClinicServicesDataContext();
	const {
		searchQuery,
		setSearchQuery,
		statusFilter,
		setStatusFilter,
		browserData,
	} = useClinicServicesFilterContext();

	const inputRef = useRef<HTMLInputElement>(null);

	const hasSearchTerm = searchQuery.trim().length > 0;
	const hasActiveFilters = hasSearchTerm || statusFilter !== "ALL";
	const activeFilterCount =
		(hasSearchTerm ? 1 : 0) + (statusFilter !== "ALL" ? 1 : 0);

	const handleSearchChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setSearchQuery(event.target.value);
		},
		[setSearchQuery],
	);

	const handleClearSearch = useCallback(() => {
		setSearchQuery("");
		inputRef.current?.focus();
	}, [setSearchQuery]);

	const handleStatusFilterChange = useCallback(
		(nextValue: string | null) => {
			if (nextValue && isClinicServiceStatusFilter(nextValue)) {
				setStatusFilter(nextValue);
			}
		},
		[setStatusFilter],
	);

	const handleResetAllFilters = useCallback(() => {
		setSearchQuery("");
		setStatusFilter("ALL");
		inputRef.current?.focus();
	}, [setSearchQuery, setStatusFilter]);

	return {
		inputRef,
		searchQuery,
		statusFilter,
		hasSearchTerm,
		hasActiveFilters,
		activeFilterCount,
		isSearching: browserData.isSearching,
		serviceHitsCount: browserData.serviceHits.length,
		categoryHitsCount: browserData.rootNodes.length,
		totalCategoriesCount: categories.length,
		totalCatalogsCount: catalogs.length,
		statusFilterOptions: SERVICE_STATUS_FILTER_OPTIONS,
		handleSearchChange,
		handleClearSearch,
		handleStatusFilterChange,
		handleResetAllFilters,
	};
}
