import { useCallback } from "react";
import { useClinicServicesCreateFormContext } from "../contexts/clinic-services-create-form.context";
import { useClinicServicesFilterContext } from "../contexts/clinic-services-filter.context";

export function useClinicServicesEmptyState() {
	const { searchQuery, statusFilter, setSearchQuery, setStatusFilter } =
		useClinicServicesFilterContext();
	const { openCreateSheet } = useClinicServicesCreateFormContext();

	const hasActiveFilters =
		searchQuery.trim().length > 0 || statusFilter !== "ALL";

	const handleOpenCreateService = useCallback(() => {
		openCreateSheet();
	}, [openCreateSheet]);

	const handleResetFilters = useCallback(() => {
		setSearchQuery("");
		setStatusFilter("ALL");
	}, [setSearchQuery, setStatusFilter]);

	return {
		hasActiveFilters,
		handleOpenCreateService,
		handleResetFilters,
	};
}
