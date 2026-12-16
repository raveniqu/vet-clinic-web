import { queryOptions } from "@tanstack/react-query";
import { coreKeys } from "../keys";
import {
	getCoreClinicProfile,
	getCoreClinicProfileSnapshot,
} from "../mocks/core.mock-store";

export function getClinicProfileQuery() {
	return queryOptions({
		queryKey: coreKeys.clinicProfile(),
		queryFn: () => getCoreClinicProfile(),
		initialData: () => getCoreClinicProfileSnapshot(),
	});
}
