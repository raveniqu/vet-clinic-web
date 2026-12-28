import { queryOptions } from "@tanstack/react-query";
import { getClinicBusinessHoursFn } from "#/server-functions/core/get-clinic-business-hours.fn";
import { coreKeys } from "../keys";

export function getClinicBusinessHoursQuery() {
	return queryOptions({
		queryKey: coreKeys.clinicBusinessHours(),
		queryFn: () => getClinicBusinessHoursFn(),
	});
}
