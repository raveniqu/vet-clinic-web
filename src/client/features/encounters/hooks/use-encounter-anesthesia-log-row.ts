import { useRemoveAnesthesiaMonitoringLogMutation } from "#/client/caches/encounters/mutates/remove-anesthesia-monitoring-log.mutate";
import { useEncounterAnesthesiaLogItemContext } from "#/client/features/encounters/contexts/encounter-anesthesia-log-item.context";
import { useEncounterTabSurgeryContext } from "#/client/features/encounters/contexts/encounter-tab-surgery.context";
import { ANESTHESIA_PHASE_META } from "#/client/features/encounters/helpers/encounter-tab-surgery.helper";
import { formatEncounterClockLabel } from "#/client/features/encounters/helpers/encounter-time.helper";

export function useEncounterAnesthesiaLogRow() {
	const { capabilities } = useEncounterTabSurgeryContext();
	const { log, surgery } = useEncounterAnesthesiaLogItemContext();
	const removeMutation = useRemoveAnesthesiaMonitoringLogMutation();

	const phaseMeta = ANESTHESIA_PHASE_META[log.phase];
	const recordedClockLabel = formatEncounterClockLabel(log.recordedAt);
	const canDelete =
		capabilities.canDeleteAnesthesiaMonitoring &&
		(surgery.surgeryStatus === "IN_PROGRESS" ||
			surgery.surgeryStatus === "IN_RECOVERY");

	const removeLog = async () => {
		if (removeMutation.isPending) return;
		await removeMutation.mutateAsync({
			encounterId: surgery.encounterId,
			surgeryRecordId: surgery.surgeryRecordId,
			monitoringLogId: log.monitoringLogId,
		});
	};

	return {
		log,
		phaseMeta,
		recordedClockLabel,
		canDelete,
		isDeleting: removeMutation.isPending,
		removeLog: () => void removeLog(),
	};
}
