import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { getCurrentStaffQuery } from "#/client/caches/auth/queries/get-current-staff.query";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";
import { getEncounterRbacPermissions } from "../helpers/encounter-rbac.helper";

export function useEncountersScreen() {
	const isMobile = useIsMobile();
	const currentStaffQuery = useQuery(getCurrentStaffQuery());

	const permissions = useMemo(
		() => getEncounterRbacPermissions(currentStaffQuery.data?.role),
		[currentStaffQuery.data?.role],
	);

	return {
		isMobile,
		staff: currentStaffQuery.data ?? null,
		permissions,
	};
}
