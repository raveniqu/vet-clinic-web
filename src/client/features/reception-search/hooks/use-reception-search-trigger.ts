import { useReceptionSearchContext } from "#/client/features/reception-search/contexts/reception-search.context";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function useReceptionSearchTrigger() {
	const isMobile = useIsMobile();
	const { openSearch } = useReceptionSearchContext();

	return {
		isMobile,
		openSearch,
	};
}
