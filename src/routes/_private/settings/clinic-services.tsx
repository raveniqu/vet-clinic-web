import { createFileRoute } from "@tanstack/react-router";
import { getClinicProfileQuery } from "#/client/caches/core/queries/get-clinic-profile.query";
import { listServiceCatalogsQuery } from "#/client/caches/core/queries/list-service-catalogs.query";
import { listServiceCategoriesQuery } from "#/client/caches/core/queries/list-service-categories.query";
import { listServicePricesQuery } from "#/client/caches/core/queries/list-service-prices.query";
import { ClinicServicesScreen } from "#/client/features/settings/clinic-services/screen";
import { ClinicServicesErrorScreen } from "#/client/features/settings/clinic-services/screens/clinic-services-error.screen";
import { ClinicServicesLoaderScreen } from "#/client/features/settings/clinic-services/screens/clinic-services-loader.screen";

export const Route = createFileRoute("/_private/settings/clinic-services")({
	loader: ({ context }) =>
		Promise.all([
			context.queryClient.query(listServiceCategoriesQuery()),
			context.queryClient.query(listServiceCatalogsQuery()),
			context.queryClient.query(listServicePricesQuery()),
			context.queryClient.query(getClinicProfileQuery()).catch(() => undefined),
		]),
	pendingComponent: ClinicServicesLoaderScreen,
	errorComponent: ClinicServicesErrorScreen,
	component: ClinicServicesScreen,
});
