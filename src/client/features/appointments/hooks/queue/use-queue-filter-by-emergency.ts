import { useCallback } from "react";
import { useQueueFilterContext } from "#/client/features/appointments/contexts/queue/queue-filter.context";
import type { QueuePriorityLevelDto } from "#/shared/schemas/queues/queue-enums.schema";

const PRIORITY_FILTER_OPTIONS: readonly {
	value: QueuePriorityLevelDto | "ALL";
	label: string;
}[] = [
	{ value: "ALL", label: "ทุกระดับความเร่งด่วน" },
	{ value: "EMERGENCY", label: "ฉุกเฉิน" },
	{ value: "URGENT", label: "เร่งด่วน" },
	{ value: "NORMAL", label: "ปกติ" },
];

export function useQueueFilterByEmergency() {
	const { priorityFilter, setPriorityFilter } = useQueueFilterContext();

	const handlePriorityChange = useCallback(
		(nextValue: string) => {
			if (
				nextValue === "ALL" ||
				nextValue === "EMERGENCY" ||
				nextValue === "URGENT" ||
				nextValue === "NORMAL"
			) {
				setPriorityFilter(nextValue);
			}
		},
		[setPriorityFilter],
	);

	return {
		priorityFilter,
		priorityOptions: PRIORITY_FILTER_OPTIONS,
		handlePriorityChange,
	};
}
