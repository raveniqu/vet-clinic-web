import { useTransitionSurgeryStatusMutation } from "#/client/caches/encounters/mutates/transition-surgery-status.mutate";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterSurgeryRecordItemContext } from "#/client/features/encounters/contexts/encounter-surgery-record-item.context";
import { useEncounterTabSurgeryContext } from "#/client/features/encounters/contexts/encounter-tab-surgery.context";
import { resolveEncounterSafetyActor } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import {
	formatSurgeryPriceLabel,
	SURGERY_ANESTHESIA_TYPE_LABELS,
	SURGERY_PROCEDURE_CATEGORY_LABELS,
	SURGERY_STATUS_META,
} from "#/client/features/encounters/helpers/encounter-tab-surgery.helper";
import {
	formatEncounterClockLabel,
	formatEncounterStartedLabel,
} from "#/client/features/encounters/helpers/encounter-time.helper";

export function useEncounterSurgeryRecordCard() {
	const { merged, permissions, currentStaff, setActiveTab } =
		useEncounterDetailContext();
	const {
		capabilities,
		openEditSurgerySheet,
		openAnesthesiaLogSheet,
		openDischargeDialog,
		openReferralDialog,
		openCancelDialog,
	} = useEncounterTabSurgeryContext();
	const { surgery, isHighlighted } = useEncounterSurgeryRecordItemContext();
	const transitionMutation = useTransitionSurgeryStatusMutation();

	const actor = resolveEncounterSafetyActor({
		currentStaff,
		permissions,
		fallbackVetId: merged.detail.encounter.veterinarianId,
	});

	const statusMeta = SURGERY_STATUS_META[surgery.surgeryStatus];
	const categoryLabel =
		SURGERY_PROCEDURE_CATEGORY_LABELS[surgery.procedureCategory];
	const anesthesiaLabel =
		SURGERY_ANESTHESIA_TYPE_LABELS[surgery.anesthesiaType];
	const priceLabel = formatSurgeryPriceLabel(surgery.servicePriceSnapshot);
	const startedAtLabel = formatEncounterStartedLabel(surgery.startedAt);
	const endedClockLabel = surgery.endedAt
		? formatEncounterClockLabel(surgery.endedAt)
		: "กำลังดำเนินการ";

	const isInProgress = surgery.surgeryStatus === "IN_PROGRESS";
	const isInRecovery = surgery.surgeryStatus === "IN_RECOVERY";
	const isActiveOrRecovery = isInProgress || isInRecovery;

	const canEditNotes =
		capabilities.canManageSurgeryRecords &&
		surgery.surgeryStatus !== "CANCELLED";
	const canMoveToRecovery =
		capabilities.canManageSurgeryRecords && isInProgress;
	const canDischargeOrReferOrCancel =
		capabilities.canManageSurgeryRecords && isActiveOrRecovery;
	const canRecordMonitoring =
		capabilities.canRecordAnesthesiaMonitoring && isActiveOrRecovery;

	const moveToRecovery = async () => {
		if (transitionMutation.isPending) return;
		await transitionMutation.mutateAsync({
			payload: {
				encounterId: surgery.encounterId,
				actorStaffId: actor.actorStaffId,
				actorRole: actor.actorRole,
				surgeryRecordId: surgery.surgeryRecordId,
				targetStatus: "IN_RECOVERY",
				shouldUpdatePetNeutered: false,
				shouldCreateSutureRemovalFollowUp: false,
			},
		});
	};

	return {
		surgery,
		isHighlighted,
		statusMeta,
		categoryLabel,
		anesthesiaLabel,
		priceLabel,
		startedAtLabel,
		endedClockLabel,
		canEditNotes,
		canMoveToRecovery,
		canDischargeOrReferOrCancel,
		canRecordMonitoring,
		isMovingToRecovery: transitionMutation.isPending,
		openEditNotes: () => openEditSurgerySheet(surgery),
		openAddMonitoringLog: () => openAnesthesiaLogSheet(surgery),
		moveToRecovery: () => void moveToRecovery(),
		openDischarge: () => openDischargeDialog(surgery),
		openReferral: () => openReferralDialog(surgery),
		openCancel: () => openCancelDialog(surgery),
		openDocumentsTab: () =>
			setActiveTab("documents-amendments", undefined, "documents"),
	};
}
