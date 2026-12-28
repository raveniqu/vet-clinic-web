import { queryOptions } from "@tanstack/react-query";
import { coreKeys } from "../keys";
import {
	getCoreClosures,
	getCoreClosuresSnapshot,
} from "../mocks/core.mock-store";

export function getClinicClosuresQuery() {
	return queryOptions({
		queryKey: coreKeys.clinicClosures(),
		queryFn: () => getCoreClosures(),
		initialData: () => getCoreClosuresSnapshot(),
	});
}
