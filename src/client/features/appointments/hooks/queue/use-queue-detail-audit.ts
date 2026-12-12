import { useQueueDetailContext } from "#/client/features/appointments/contexts/queue/queue-detail.context";
import { formatThaiDateTimeLabel } from "#/client/features/appointments/helpers/queue/queue-time.helper";

export function useQueueDetailAudit() {
	const { selectedEntry } = useQueueDetailContext();

	if (!selectedEntry) {
		return {
			hasEntry: false as const,
			createdAtLabel: "",
			createdByName: "",
			updatedAtLabel: "",
			updatedByName: null as string | null,
		};
	}

	return {
		hasEntry: true as const,
		createdAtLabel: formatThaiDateTimeLabel(selectedEntry.createdAt),
		createdByName: selectedEntry.createdByName,
		updatedAtLabel: formatThaiDateTimeLabel(selectedEntry.updatedAt),
		updatedByName: selectedEntry.updatedByName,
	};
}
