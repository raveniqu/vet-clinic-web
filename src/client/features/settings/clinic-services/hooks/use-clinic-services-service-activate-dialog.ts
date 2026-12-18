import { useCallback, useMemo } from "react";
import { useUpdateServiceCatalogMutation } from "#/client/caches/core/mutates/update-service-catalog.mutate";
import { useClinicServicesBrowserContext } from "../contexts/clinic-services-browser.context";
import {
	buildActivateServiceCatalogPayload,
	formatThbCurrency,
} from "../helpers/clinic-services.helper";
import { resolveEffectiveActivePrice } from "../helpers/clinic-services-price.helper";

export function useClinicServicesServiceActivateDialog() {
	const { catalogs, prices, activatePromptServiceId, closeActivatePrompt } =
		useClinicServicesBrowserContext();
	const updateCatalogMutation = useUpdateServiceCatalogMutation();

	const service = useMemo(
		() =>
			activatePromptServiceId !== null
				? (catalogs.find(
						(srv) => srv.serviceCatalogId === activatePromptServiceId,
					) ?? null)
				: null,
		[activatePromptServiceId, catalogs],
	);

	const activePriceText = useMemo(() => {
		if (activatePromptServiceId === null) return "";
		const activePrice = resolveEffectiveActivePrice(
			activatePromptServiceId,
			prices,
		);
		return activePrice ? formatThbCurrency(activePrice.unitPrice) : "";
	}, [activatePromptServiceId, prices]);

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
