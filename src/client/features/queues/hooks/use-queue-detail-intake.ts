import { useQuery } from "@tanstack/react-query";
import { getCurrentStaffQuery } from "#/client/caches/auth/queries/get-current-staff.query";
import { useQueueDetailContext } from "#/client/features/queues/contexts/queue-detail.context";
import { getEncounterStatusMeta } from "#/client/features/queues/helpers/queue-status.helper";
import { formatThaiTimeLabel } from "#/client/shared/helpers/bangkok-time.helper";

export function useQueueDetailIntake() {
	const { selectedEntry } = useQueueDetailContext();
	const currentStaffQuery = useQuery(getCurrentStaffQuery());

	const encounterMeta = selectedEntry?.linkedEncounter
		? getEncounterStatusMeta(selectedEntry.linkedEncounter.encounterStatus)
		: null;

	return {
		selectedEntry,
		responsibleName: currentStaffQuery.data?.fullName ?? "ผู้ใช้งานปัจจุบัน",
		encounterMeta,
		encounterStartedLabel: selectedEntry?.linkedEncounter
			? formatThaiTimeLabel(selectedEntry.linkedEncounter.startedAt)
			: null,
		encounterClosedLabel: selectedEntry?.linkedEncounter?.closedAt
			? formatThaiTimeLabel(selectedEntry.linkedEncounter.closedAt)
			: null,
	};
}
