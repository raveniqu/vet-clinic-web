import { useCallback, useMemo } from "react";
import { useUpdateServiceCatalogMutation } from "#/client/caches/core/mutates/update-service-catalog.mutate";
import { useClinicServicesDataContext } from "../contexts/clinic-services-data.context";
import {
	useClinicServicesDialogsActionsContext,
	useClinicServicesDialogsStateContext,
} from "../contexts/clinic-services-dialogs.context";
import {
	buildActivateServiceCatalogPayload,
	formatThbCurrency,
} from "../helpers/clinic-services.helper";

export function useClinicServicesServiceActivateDialog() {
	const { catalogsById, activePriceByCatalogId } =
		useClinicServicesDataContext();
	const { activatePromptServiceId } = useClinicServicesDialogsStateContext();
	const { closeActivatePrompt } = useClinicServicesDialogsActionsContext();
	const updateCatalogMutation = useUpdateServiceCatalogMutation();

	const service =
		activatePromptServiceId !== null
			? (catalogsById.get(activatePromptServiceId) ?? null)
			: null;

	const activePriceText = useMemo(() => {
		if (activatePromptServiceId === null) return "";
		const activePrice = activePriceByCatalogId.get(activatePromptServiceId);
		return activePrice ? formatThbCurrency(activePrice.unitPrice) : "";
	}, [activatePromptServiceId, activePriceByCatalogId]);

	const onOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (updateCatalogMutation.isPending && !nextOpen) return;
			if (!nextOpen) {
				closeActivatePrompt();
			}
		},
		[closeActivatePrompt, updateCatalogMutation.isPending],
	);

	const onConfirmActivate = useCallback(async () => {
		if (!service) return;
		await updateCatalogMutation.mutateAsync(
			buildActivateServiceCatalogPayload(service),
		);
		closeActivatePrompt();
	}, [closeActivatePrompt, service, updateCatalogMutation]);

	return {
		isOpen: activatePromptServiceId !== null && service !== null,
		serviceName: service?.serviceName ?? "",
		activePriceText,
		isPending: updateCatalogMutation.isPending,
		onOpenChange,
		onConfirmActivate,
	};
}
