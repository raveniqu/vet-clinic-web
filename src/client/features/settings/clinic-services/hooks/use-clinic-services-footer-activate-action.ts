import { useCallback } from "react";
import { useUpdateServiceCatalogMutation } from "#/client/caches/core/mutates/update-service-catalog.mutate";
import { useClinicServicesDataContext } from "../contexts/clinic-services-data.context";
import { useClinicServicesSheetContext } from "../contexts/clinic-services-sheet.context";
import { buildActivateServiceCatalogPayload } from "../helpers/clinic-services.helper";

export function useClinicServicesFooterActivateAction() {
	const { catalogsById } = useClinicServicesDataContext();
	const { currentView } = useClinicServicesSheetContext();
	const updateCatalogMutation = useUpdateServiceCatalogMutation();

	const serviceCatalogId =
		currentView?.kind === "service-detail"
			? currentView.serviceCatalogId
			: null;

	const currentService =
		serviceCatalogId !== null
			? (catalogsById.get(serviceCatalogId) ?? null)
			: null;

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
