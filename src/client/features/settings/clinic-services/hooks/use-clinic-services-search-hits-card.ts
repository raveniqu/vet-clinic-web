import { useCallback } from "react";
import { useClinicServicesFilterContext } from "../contexts/clinic-services-filter.context";
import { useClinicServicesSheetContext } from "../contexts/clinic-services-sheet.context";

export function useClinicServicesSearchHitsCard() {
	const { browserData } = useClinicServicesFilterContext();
	const { openServiceDirect } = useClinicServicesSheetContext();

	const handleOpenService = useCallback(
		(serviceCatalogId: number) => {
			openServiceDirect(serviceCatalogId, "details");
		},
		[openServiceDirect],
	);

	return {
		serviceHits: browserData.serviceHits,
		hasRootNodes: browserData.rootNodes.length > 0,
		isSearching: browserData.isSearching,
		handleOpenService,
	};
}
