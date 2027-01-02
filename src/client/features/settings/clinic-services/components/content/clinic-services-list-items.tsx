import { useClinicServicesListItems } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-list-items";
import { ClinicServicesCategoryTree } from "./clinic-services-category-tree";
import { ClinicServicesEmptyState } from "./clinic-services-empty-state";
import { ClinicServicesSearchHitsCard } from "./clinic-services-search-hits-card";

export function ClinicServicesListItems() {
	const { hasNoResults, hasServiceHits, hasRootNodes } =
		useClinicServicesListItems();

	if (hasNoResults) {
		return <ClinicServicesEmptyState />;
	}

	return (
		<div className="flex min-h-0 w-full flex-1 flex-col gap-4">
			{hasServiceHits && <ClinicServicesSearchHitsCard />}
			{hasRootNodes && <ClinicServicesCategoryTree />}
		</div>
	);
}
