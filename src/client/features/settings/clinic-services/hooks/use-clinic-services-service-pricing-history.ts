import { useCallback, useMemo, useState } from "react";
import { useUpdateServicePriceStatusMutation } from "#/client/caches/core/mutates/update-service-price-status.mutate";
import type { ServicePriceLifecycleStatusDto } from "#/shared/schemas/core/core-enums.schema";
import type { ServicePriceDto } from "#/shared/schemas/core/core-responses.schema";
import { useClinicServicesDataContext } from "../contexts/clinic-services-data.context";
import { useClinicServicesDialogsActionsContext } from "../contexts/clinic-services-dialogs.context";
import { useClinicServicesSheetContext } from "../contexts/clinic-services-sheet.context";
import { sortServicePriceHistoryFromList } from "../helpers/clinic-services-price.helper";

export interface ServicePriceHistoryEntry {
	readonly price: ServicePriceDto;
	readonly isFutureScheduledActive: boolean;
}

export function useClinicServicesServicePricingHistory() {
	const { catalogsById, pricesByCatalogId } = useClinicServicesDataContext();
	const { currentView } = useClinicServicesSheetContext();
	const { openActivatePrompt, openEditPriceDialog } =
		useClinicServicesDialogsActionsContext();
	const updatePriceStatusMutation = useUpdateServicePriceStatusMutation();

	const [updatingPriceId, setUpdatingPriceId] = useState<number | null>(null);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	const serviceCatalogId =
		currentView?.kind === "service-detail"
			? currentView.serviceCatalogId
			: null;

	const currentService =
		serviceCatalogId !== null
			? (catalogsById.get(serviceCatalogId) ?? null)
			: null;

	const priceHistory = useMemo<readonly ServicePriceHistoryEntry[]>(() => {
		if (serviceCatalogId === null) return [];
		const catalogPrices = pricesByCatalogId.get(serviceCatalogId);
		if (!catalogPrices || catalogPrices.length === 0) return [];
		const nowMs = Date.now();
		return sortServicePriceHistoryFromList(catalogPrices).map((price) => ({
			price,
			isFutureScheduledActive:
				price.status === "ACTIVE" && Date.parse(price.effectiveFrom) > nowMs,
		}));
	}, [pricesByCatalogId, serviceCatalogId]);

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
