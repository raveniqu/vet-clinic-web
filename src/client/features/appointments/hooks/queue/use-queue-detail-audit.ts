import { useQueueDetailContext } from "#/client/features/appointments/contexts/queue/queue-detail.context";
import { formatThaiDateTimeLabel } from "#/client/features/appointments/helpers/queue/queue-time.helper";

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
