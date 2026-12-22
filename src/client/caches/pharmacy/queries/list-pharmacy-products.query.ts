import { queryOptions } from "@tanstack/react-query";
import type { ListPharmacyProductsFilterInput } from "#/shared/schemas/pharmacy/pharmacy-inputs.schema";
import { pharmacyKeys } from "../keys";
import {
	getPharmacyProductsSnapshotSync,
	listPharmacyProductsInStore,
} from "../mocks/pharmacy.mock-store";

export function listPharmacyProductsQuery(
	filters?: ListPharmacyProductsFilterInput,
) {
	return queryOptions({
		queryKey: pharmacyKeys.products(filters),
		queryFn: () => listPharmacyProductsInStore(filters),
		initialData: () => getPharmacyProductsSnapshotSync(filters),
	});
}
