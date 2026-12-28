import { useState } from "react";
import { useQueueFilterContext } from "#/client/features/queues/contexts/queue-filter.context";

export function useQueueMobileFilterPopover() {
	const [open, setOpen] = useState(false);
	const { hasActiveFilters, activeFilterCount } = useQueueFilterContext();

	return {
		open,
		setOpen,
		hasActiveFilters,
		activeFilterCount,
	};
}
