import { useClinicServicesFilterContext } from "../contexts/clinic-services-filter.context";

export function useClinicServicesListItems() {
	const { browserData } = useClinicServicesFilterContext();
	const hasRootNodes = browserData.rootNodes.length > 0;
	const hasServiceHits = browserData.serviceHits.length > 0;

	return {
		hasRootNodes,
		hasServiceHits,
		hasNoResults: !hasRootNodes && !hasServiceHits,
	};
}
