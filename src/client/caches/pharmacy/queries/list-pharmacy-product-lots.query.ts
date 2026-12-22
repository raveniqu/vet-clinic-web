import { queryOptions } from "@tanstack/react-query";
import type { ListPharmacyProductLotsFilterInput } from "#/shared/schemas/pharmacy/pharmacy-inputs.schema";
import { pharmacyKeys } from "../keys";
import {
	getPharmacyProductLotsSnapshotSync,
	listPharmacyProductLotsInStore,
} from "../mocks/pharmacy.mock-store";

export function listPharmacyProductLotsQuery(
	filters?: ListPharmacyProductLotsFilterInput,
) {
	return queryOptions({
		queryKey: pharmacyKeys.productLots(filters),
		queryFn: () => listPharmacyProductLotsInStore(filters),
		initialData: () => getPharmacyProductLotsSnapshotSync(filters),
	});
}
