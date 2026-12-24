import { useUpdateCostEstimateStatusMutation } from "#/client/caches/estimates/mutates/update-cost-estimate-status.mutate";
import { useEncounterCostEstimateItemContext } from "#/client/features/encounters/contexts/encounter-cost-estimate-item.context";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabSurgeryContext } from "#/client/features/encounters/contexts/encounter-tab-surgery.context";
import { resolveEncounterSafetyActor } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import {
	COST_ESTIMATE_STATUS_META,
	formatSurgeryPriceRangeLabel,
} from "#/client/features/encounters/helpers/encounter-tab-surgery.helper";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import type { CostEstimateStatusDto } from "#/shared/schemas/estimates/estimate-enums.schema";

export function useEncounterCostEstimateCard() {
	const { merged, permissions, currentStaff } = useEncounterDetailContext();
	const { capabilities, openCreateConsentSheet } =
		useEncounterTabSurgeryContext();
	const { estimate } = useEncounterCostEstimateItemContext();
	const updateStatusMutation = useUpdateCostEstimateStatusMutation();

	const actor = resolveEncounterSafetyActor({
		currentStaff,
		permissions,
		fallbackVetId: merged.detail.encounter.veterinarianId,
	});

	const statusMeta = COST_ESTIMATE_STATUS_META[estimate.estimateStatus];
	const priceRangeLabel = formatSurgeryPriceRangeLabel(
		estimate.estimatedMinTotal,
		estimate.estimatedMaxTotal,
	);
	const itemsSummary = estimate.items
		.map(
			(line) =>
				`${line.itemNameSnapshot}${line.quantity > 1 ? ` × ${line.quantity}` : ""}`,
		)
		.join(" · ");
	const validUntilLabel = estimate.validUntil
		? formatThaiShortDate(estimate.validUntil)
		: "ไม่จำกัดวันหมดอายุ";

	const updateStatus = async (targetStatus: CostEstimateStatusDto) => {
		if (updateStatusMutation.isPending) return;
		await updateStatusMutation.mutateAsync({
			actorStaffId: actor.actorStaffId,
			actorRole: actor.actorRole,
			costEstimateId: estimate.costEstimateId,
			targetStatus,
		});
	};

	const canPresentToOwner =
		capabilities.canCreateOrPresentEstimate &&
		estimate.estimateStatus === "DRAFT";
	const canRecordOwnerDecision =
		capabilities.canDecideEstimateOutcome &&
		(estimate.estimateStatus === "DRAFT" ||
			estimate.estimateStatus === "PRESENTED");
	const canCreateLinkedConsent =
		capabilities.canManageConsents &&
		(estimate.estimateStatus === "ACCEPTED" ||
			estimate.estimateStatus === "PRESENTED");

	return {
		estimate,
		statusMeta,
		priceRangeLabel,
		itemsSummary,
		validUntilLabel,
		canPresentToOwner,
		canRecordOwnerDecision,
		canCreateLinkedConsent,
		isUpdatingStatus: updateStatusMutation.isPending,
		presentToOwner: () => void updateStatus("PRESENTED"),
		acceptEstimate: () => void updateStatus("ACCEPTED"),
		declineEstimate: () => void updateStatus("DECLINED"),
		createLinkedConsent: () => openCreateConsentSheet(estimate.costEstimateId),
	};
}
