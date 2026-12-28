import { queryOptions } from "@tanstack/react-query";
import { getClinicProfileFn } from "#/server-functions/core/get-clinic-profile.fn";
import { coreKeys } from "../keys";

export function getClinicProfileQuery() {
	return queryOptions({
		queryKey: coreKeys.clinicProfile(),
		queryFn: () => getClinicProfileFn(),
	});
}
