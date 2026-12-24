import { useRemoveAnesthesiaMonitoringLogMutation } from "#/client/caches/encounters/mutates/remove-anesthesia-monitoring-log.mutate";
import { useEncounterAnesthesiaLogItemContext } from "#/client/features/encounters/contexts/encounter-anesthesia-log-item.context";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabSurgeryContext } from "#/client/features/encounters/contexts/encounter-tab-surgery.context";
import { resolveEncounterSafetyActor } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import { ANESTHESIA_PHASE_META } from "#/client/features/encounters/helpers/encounter-tab-surgery.helper";
import { formatEncounterClockLabel } from "#/client/features/encounters/helpers/encounter-time.helper";

export function useEncounterAnesthesiaLogRow() {
	const { merged, permissions, currentStaff } = useEncounterDetailContext();
	const { capabilities } = useEncounterTabSurgeryContext();
	const { log, surgery } = useEncounterAnesthesiaLogItemContext();
	const removeMutation = useRemoveAnesthesiaMonitoringLogMutation();

	const actor = resolveEncounterSafetyActor({
		currentStaff,
		permissions,
		fallbackVetId: merged.detail.encounter.veterinarianId,
	});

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
			actorStaffId: actor.actorStaffId,
			actorRole: actor.actorRole,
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
