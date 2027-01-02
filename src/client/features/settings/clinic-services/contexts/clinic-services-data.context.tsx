import { useSuspenseQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { createContext, useContext, useMemo } from "react";
import { listServiceCatalogsQuery } from "#/client/caches/core/queries/list-service-catalogs.query";
import { listServiceCategoriesQuery } from "#/client/caches/core/queries/list-service-categories.query";
import { listServicePricesQuery } from "#/client/caches/core/queries/list-service-prices.query";
import { flattenServiceCategoryTree } from "#/client/shared/helpers/service-category-tree.helper";
import type { ClinicServiceCatalogIndex } from "../helpers/clinic-services.helper";
import { buildClinicServiceCatalogIndex } from "../helpers/clinic-services.helper";

const ClinicServicesDataContext =
	createContext<ClinicServiceCatalogIndex | null>(null);

export function ClinicServicesDataProvider({
	children,
}: {
	children: ReactNode;
}) {
	const { data: categoryTree } = useSuspenseQuery(listServiceCategoriesQuery());
	const categories = useMemo(
		() => flattenServiceCategoryTree(categoryTree),
		[categoryTree],
	);
	const { data: catalogs } = useSuspenseQuery(listServiceCatalogsQuery());
	const { data: prices } = useSuspenseQuery(listServicePricesQuery());

	const value = useMemo<ClinicServiceCatalogIndex>(
		() => buildClinicServiceCatalogIndex(categories, catalogs, prices),
		[categories, catalogs, prices],
	);

	return (
		<ClinicServicesDataContext.Provider value={value}>
			{children}
		</ClinicServicesDataContext.Provider>
	);
}

export function useClinicServicesDataContext(): ClinicServiceCatalogIndex {
	const context = useContext(ClinicServicesDataContext);
	if (!context) {
		throw new Error(
			"useClinicServicesDataContext must be used inside ClinicServicesDataProvider",
		);
	}
	return context;
}
