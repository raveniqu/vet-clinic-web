import { queryOptions } from "@tanstack/react-query";
import { coreKeys } from "../keys";
import {
	getCoreClinicScheduleConfig,
	getCoreScheduleConfigSnapshot,
} from "../mocks/core.mock-store";

export function getClinicScheduleConfigQuery() {
	return queryOptions({
		queryKey: coreKeys.clinicScheduleConfig(),
		queryFn: () => getCoreClinicScheduleConfig(),
		initialData: () => getCoreScheduleConfigSnapshot(),
	});
}
