import { queryOptions } from "@tanstack/react-query";
import {
	getCoreClinicScheduleConfig,
	getCoreScheduleConfigSnapshot,
} from "../core.mock-store";
import { coreKeys } from "../keys";

export function getClinicScheduleConfigQuery() {
	return queryOptions({
		queryKey: coreKeys.clinicScheduleConfig(),
		queryFn: () => getCoreClinicScheduleConfig(),
		initialData: () => getCoreScheduleConfigSnapshot(),
	});
}
