import { queryOptions } from "@tanstack/react-query";
import type { ListPharmacyStockMovementsFilterInput } from "#/shared/schemas/pharmacy/pharmacy-inputs.schema";
import { pharmacyKeys } from "../keys";
import {
	getPharmacyStockMovementsSnapshotSync,
	listPharmacyStockMovementsInStore,
} from "../mocks/pharmacy.mock-store";

export function listPharmacyStockMovementsQuery(
	filters?: ListPharmacyStockMovementsFilterInput,
) {
	return queryOptions({
		queryKey: pharmacyKeys.stockMovements(filters),
		queryFn: () => listPharmacyStockMovementsInStore(filters),
		initialData: () => getPharmacyStockMovementsSnapshotSync(filters),
	});
}
