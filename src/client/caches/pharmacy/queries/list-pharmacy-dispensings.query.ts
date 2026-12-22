import { queryOptions } from "@tanstack/react-query";
import type { ListPharmacyDispensingsFilterInput } from "#/shared/schemas/pharmacy/pharmacy-inputs.schema";
import { pharmacyKeys } from "../keys";
import {
	getPharmacyDispensingsSnapshotSync,
	listPharmacyDispensingsInStore,
} from "../mocks/pharmacy.mock-store";

export function listPharmacyDispensingsQuery(
	filters?: ListPharmacyDispensingsFilterInput,
) {
	return queryOptions({
		queryKey: pharmacyKeys.dispensings(filters),
		queryFn: () => listPharmacyDispensingsInStore(filters),
		initialData: () => getPharmacyDispensingsSnapshotSync(filters),
	});
}
