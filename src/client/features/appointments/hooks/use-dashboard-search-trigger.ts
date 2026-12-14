import { useDashboardSearchContext } from "#/client/features/appointments/contexts/dashboard-search.context";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function useDashboardSearchTrigger() {
	const isMobile = useIsMobile();
	const { openSearch } = useDashboardSearchContext();

	return {
		isMobile,
		openSearch,
	};
}
