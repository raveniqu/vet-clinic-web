import { useAdvanceDiagnosticOrderStatusMutation } from "#/client/caches/encounters/mutates/advance-diagnostic-order-status.mutate";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterDiagnosticOrderItemContext } from "#/client/features/encounters/contexts/encounter-diagnostic-order-item.context";
import { useEncounterTabDiagnosticsContext } from "#/client/features/encounters/contexts/encounter-tab-diagnostics.context";
import {
	canAdvanceOrderProgress,
	canCancelDiagnosticOrder,
	canEditDiagnosticOrderResults,
	canReviewDiagnosticOrder,
	DIAGNOSTIC_EXECUTION_MODE_META,
	DIAGNOSTIC_ORDER_STATUS_META,
	DIAGNOSTIC_TYPE_LABELS,
	formatDiagnosticAmountLabel,
	isImagingDiagnosticType,
} from "#/client/features/encounters/helpers/encounter-tab-diagnostics.helper";
import { resolveEncounterSafetyActor } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import { formatEncounterStartedLabel } from "#/client/features/encounters/helpers/encounter-time.helper";

export function useEncounterDiagnosticOrderCard() {
	const { merged, permissions, currentStaff } = useEncounterDetailContext();
	const { capabilities, openResultSheet, openReviewDialog, openCancelDialog } =
		useEncounterTabDiagnosticsContext();
	const { order, isHighlighted } = useEncounterDiagnosticOrderItemContext();
	const advanceMutation = useAdvanceDiagnosticOrderStatusMutation();

	const { encounter } = merged.detail;
	const executionModeMeta = DIAGNOSTIC_EXECUTION_MODE_META[order.executionMode];
	const statusMeta = DIAGNOSTIC_ORDER_STATUS_META[order.orderStatus];
	const typeLabel = DIAGNOSTIC_TYPE_LABELS[order.diagnosticType];
	const isImagingOrder = isImagingDiagnosticType(order.diagnosticType);
	const hasCriticalFlag = order.results.some(
		(item) => item.abnormalFlag === "CRITICAL",
	);

	const canAdvanceProgress = canAdvanceOrderProgress({
		orderStatus: order.orderStatus,
		capabilities,
	});
	const canAdvanceToSpecimenCollected =
		canAdvanceProgress && order.orderStatus === "ORDERED";
	const canAdvanceToInProgress =
		canAdvanceProgress &&
		(order.orderStatus === "ORDERED" ||
			order.orderStatus === "SPECIMEN_COLLECTED");
	const canEditResults = canEditDiagnosticOrderResults({
		orderStatus: order.orderStatus,
		capabilities,
	});
	const canReviewOrder = canReviewDiagnosticOrder({
		orderStatus: order.orderStatus,
		capabilities,
	});
	const canCancelOrder = canCancelDiagnosticOrder({
		orderStatus: order.orderStatus,
		capabilities,
	});

	const advanceToStatus = async (
		targetStatus: "SPECIMEN_COLLECTED" | "IN_PROGRESS",
	) => {
		if (!canAdvanceProgress || advanceMutation.isPending) return;
		const actor = resolveEncounterSafetyActor({
			currentStaff,
			permissions,
			fallbackVetId: encounter.veterinarianId,
		});
		await advanceMutation.mutateAsync({
			encounterId: encounter.encounterId,
			...actor,
			diagnosticOrderId: order.diagnosticOrderId,
			targetStatus,
		});
	};

	const editResultActionLabel = isImagingOrder
		? order.attachments.length > 0 || order.summaryNotes
			? "แก้ไขภาพและคำอ่าน"
			: "แนบภาพและคำอ่าน"
		: order.results.length > 0 || order.attachments.length > 0
			? "แก้ไขผลและไฟล์แนบ"
			: "บันทึกผลและแนบไฟล์";

	return {
		order,
		isHighlighted,
		isClosedEncounter: capabilities.isClosed,
		executionModeMeta,
		statusMeta,
		typeLabel,
		isImagingOrder,
		hasCriticalFlag,
		unitPriceLabel: formatDiagnosticAmountLabel(order.unitPrice),
		orderedAtLabel: formatEncounterStartedLabel(order.orderedAt),
		reviewedAtLabel: order.reviewedAt
			? formatEncounterStartedLabel(order.reviewedAt)
			: null,
		canAdvanceToSpecimenCollected,
		canAdvanceToInProgress,
		canEditResults,
		canReviewOrder,
		canCancelOrder,
		editResultActionLabel,
		isAdvancing: advanceMutation.isPending,
		advanceToSpecimenCollected: () =>
			void advanceToStatus("SPECIMEN_COLLECTED"),
		advanceToInProgress: () => void advanceToStatus("IN_PROGRESS"),
		openEditResults: () => openResultSheet(order),
		openReview: () => openReviewDialog(order),
		openCancel: () => openCancelDialog(order),
	};
}
