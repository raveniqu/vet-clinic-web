import { useMemo } from "react";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments-old/contexts/appointments-workspace.context";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function useAppointmentsScreen() {
	const isMobile = useIsMobile();
	const { activeTab } = useAppointmentsWorkspaceContext();

	return useMemo(
		() => ({
			isMobile,
			activeTab,
		}),
		[activeTab, isMobile],
	);
}
