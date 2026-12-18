import { queryOptions } from "@tanstack/react-query";
import { getCurrentStaffFn } from "#/server-functions/auth/get-current-staff.fn";
import { authKeys } from "../keys";

const AUTH_ME_STALE_TIME_MS = 60_000;

export function getCurrentStaffQuery() {
	return queryOptions({
		queryKey: authKeys.currentStaff(),
		queryFn: () => getCurrentStaffFn(),
		staleTime: AUTH_ME_STALE_TIME_MS,
		retry: false,
	});
}
