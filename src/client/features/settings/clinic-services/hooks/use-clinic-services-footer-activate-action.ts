import { useCallback, useMemo } from "react";
import { useUpdateServiceCatalogMutation } from "#/client/caches/core/mutates/update-service-catalog.mutate";
import { useClinicServicesBrowserContext } from "../contexts/clinic-services-browser.context";
import { buildActivateServiceCatalogPayload } from "../helpers/clinic-services.helper";

export function useClinicServicesFooterActivateAction() {
	const { currentView, catalogs } = useClinicServicesBrowserContext();
	const updateCatalogMutation = useUpdateServiceCatalogMutation();

	const serviceCatalogId =
		currentView?.kind === "service-detail"
			? currentView.serviceCatalogId
			: null;

	const currentService = useMemo(
		() =>
			serviceCatalogId !== null
				? (catalogs.find((srv) => srv.serviceCatalogId === serviceCatalogId) ??
					null)
				: null,
		[catalogs, serviceCatalogId],
	);

	const handleActivateService = useCallback(async () => {
		if (!currentService || currentService.status === "ACTIVE") return;
		await updateCatalogMutation.mutateAsync(
			buildActivateServiceCatalogPayload(currentService),
		);
	}, [currentService, updateCatalogMutation]);

	return {
		isActivatingService: updateCatalogMutation.isPending,
		handleActivateService,
	};
}
