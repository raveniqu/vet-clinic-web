import { useQueueDetailContext } from "#/client/features/queues/contexts/queue-detail.context";
import { formatThaiDateTimeLabel } from "#/client/shared/helpers/bangkok-time.helper";

export function useQueueDetailAudit() {
	const { selectedEntry } = useQueueDetailContext();

	if (!selectedEntry) {
		return {
			hasEntry: false as const,
			createdAtLabel: "",
			updatedAtLabel: "",
		};
	}

	return {
		hasEntry: true as const,
		createdAtLabel: formatThaiDateTimeLabel(selectedEntry.createdAt),
		updatedAtLabel: formatThaiDateTimeLabel(selectedEntry.updatedAt),
	};
}
