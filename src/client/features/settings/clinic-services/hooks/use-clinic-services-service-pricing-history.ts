import { useCallback, useMemo, useState } from "react";
import { useUpdateServicePriceStatusMutation } from "#/client/caches/core/mutates/update-service-price-status.mutate";
import type { ServicePriceLifecycleStatusDto } from "#/shared/schemas/core/core-enums.schema";
import { useClinicServicesBrowserContext } from "../contexts/clinic-services-browser.context";
import { sortServicePriceHistory } from "../helpers/clinic-services-price.helper";

export function useClinicServicesServicePricingHistory() {
	const {
		currentView,
		catalogs,
		prices,
		openActivatePrompt,
		openEditPriceDialog,
	} = useClinicServicesBrowserContext();
	const updatePriceStatusMutation = useUpdateServicePriceStatusMutation();

	const [updatingPriceId, setUpdatingPriceId] = useState<number | null>(null);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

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

	const priceHistory = useMemo(
		() =>
			serviceCatalogId !== null
				? sortServicePriceHistory(serviceCatalogId, prices)
				: [],
		[prices, serviceCatalogId],
	);

	const handleOpenEditPrice = useCallback(
		(servicePriceId: number) => {
			openEditPriceDialog(servicePriceId);
		},
		[openEditPriceDialog],
	);

	const handleUpdatePriceStatus = useCallback(
		async (servicePriceId: number, status: ServicePriceLifecycleStatusDto) => {
			setUpdatingPriceId(servicePriceId);
			setErrorMessage(null);
			try {
				await updatePriceStatusMutation.mutateAsync({
					servicePriceId,
					status,
					autoCloseActiveOverlap: status === "ACTIVE",
				});
				if (
					status === "ACTIVE" &&
					serviceCatalogId !== null &&
					currentService?.status === "DRAFT"
				) {
					openActivatePrompt(serviceCatalogId);
				}
			} catch (error) {
				setErrorMessage(
					error instanceof Error ? error.message : "ไม่สามารถอัปเดตสถานะราคาได้",
				);
			} finally {
				setUpdatingPriceId(null);
			}
		},
		[
			currentService?.status,
			openActivatePrompt,
			serviceCatalogId,
			updatePriceStatusMutation,
		],
	);

	return {
		priceHistory,
		updatingPriceId,
		isStatusPending: updatePriceStatusMutation.isPending,
		errorMessage,
		handleOpenEditPrice,
		handleUpdatePriceStatus,
	};
}
