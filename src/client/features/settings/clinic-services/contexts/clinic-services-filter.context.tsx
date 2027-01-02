import type { ReactNode } from "react";
import { createContext, useContext, useMemo, useState } from "react";
import { useDebouncedValue } from "#/client/shared/hooks/use-debounced-value";
import { filterClinicServiceBrowserData } from "../helpers/clinic-services.helper";
import { useExpandedServiceCategories } from "../hooks/use-expanded-service-categories";
import type { ClinicServiceStatusFilter } from "../models/clinic-services.model";
import { useClinicServicesDataContext } from "./clinic-services-data.context";

interface ClinicServicesFilterContextValue {
	searchQuery: string;
	setSearchQuery: (value: string) => void;
	statusFilter: ClinicServiceStatusFilter;
	setStatusFilter: (value: ClinicServiceStatusFilter) => void;
	browserData: ReturnType<typeof filterClinicServiceBrowserData>;
	hasExpandableCategories: boolean;
	areAllVisibleExpanded: boolean;
	isCategoryExpanded: (categoryId: number) => boolean;
	setCategoryExpanded: (categoryId: number, nextOpen: boolean) => void;
	expandCategory: (categoryId: number) => void;
	toggleExpandAllVisible: () => void;
}

const ClinicServicesFilterContext =
	createContext<ClinicServicesFilterContextValue | null>(null);

export function ClinicServicesFilterProvider({
	children,
}: {
	children: ReactNode;
}) {
	const index = useClinicServicesDataContext();
	const [searchQuery, setSearchQuery] = useState("");
	const [statusFilter, setStatusFilter] =
		useState<ClinicServiceStatusFilter>("ALL");
	const debouncedSearch = useDebouncedValue(searchQuery, 180);

	const browserData = useMemo(
		() =>
			filterClinicServiceBrowserData({
				index,
				searchQuery: debouncedSearch,
				statusFilter,
			}),
		[index, debouncedSearch, statusFilter],
	);

	const {
		hasExpandableCategories,
		areAllVisibleExpanded,
		isCategoryExpanded,
		setCategoryExpanded,
		expandCategory,
		toggleExpandAllVisible,
	} = useExpandedServiceCategories({
		rootNodes: browserData.rootNodes,
		debouncedSearchQuery: debouncedSearch,
		isSearching: browserData.isSearching,
		statusFilter,
	});

	const value = useMemo<ClinicServicesFilterContextValue>(
		() => ({
			searchQuery,
			setSearchQuery,
			statusFilter,
			setStatusFilter,
			browserData,
			hasExpandableCategories,
			areAllVisibleExpanded,
			isCategoryExpanded,
			setCategoryExpanded,
			expandCategory,
			toggleExpandAllVisible,
		}),
		[
			searchQuery,
			statusFilter,
			browserData,
			hasExpandableCategories,
			areAllVisibleExpanded,
			isCategoryExpanded,
			setCategoryExpanded,
			expandCategory,
			toggleExpandAllVisible,
		],
	);

	return (
		<ClinicServicesFilterContext.Provider value={value}>
			{children}
		</ClinicServicesFilterContext.Provider>
	);
}

export function useClinicServicesFilterContext(): ClinicServicesFilterContextValue {
	const context = useContext(ClinicServicesFilterContext);
	if (!context) {
		throw new Error(
			"useClinicServicesFilterContext must be used inside ClinicServicesFilterProvider",
		);
	}
	return context;
}
