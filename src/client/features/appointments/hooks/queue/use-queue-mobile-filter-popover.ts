import { useState } from "react";
import { useQueueFilterContext } from "#/client/features/appointments/contexts/queue/queue-filter.context";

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
