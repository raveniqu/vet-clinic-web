import { Check, FilePlus2, Send, X } from "lucide-react";
import { SURGERY_TONE_BADGE_MAP } from "#/client/features/encounters/helpers/encounter-tab-surgery.helper";
import { useEncounterCostEstimateCard } from "#/client/features/encounters/hooks/use-encounter-cost-estimate-card";
import {
	BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER,
	BUTTON_TRANSLUCENT_HOVER,
} from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Item } from "#/client/shared/shadcn/components/ui/item";

export function EncounterCostEstimateCard() {
	const {
		estimate,
		statusMeta,
		priceRangeLabel,
		itemsSummary,
		validUntilLabel,
		canPresentToOwner,
		canRecordOwnerDecision,
		canCreateLinkedConsent,
		isUpdatingStatus,
		presentToOwner,
		acceptEstimate,
		declineEstimate,
		createLinkedConsent,
	} = useEncounterCostEstimateCard();

	const StatusBadge = SURGERY_TONE_BADGE_MAP[statusMeta.tone];

	return (
		<Item variant="outline" className="flex-col items-stretch gap-3 p-4">
			<div className="flex flex-wrap items-start justify-between gap-3">
				<div className="flex min-w-0 flex-1 flex-col gap-1">
					<div className="flex flex-wrap items-center gap-2">
						<span className="text-xs font-medium text-muted-foreground tabular-nums">
							{estimate.estimateNumber}
						</span>
						<StatusBadge>{statusMeta.label}</StatusBadge>
						<span className="text-sm font-semibold text-foreground tabular-nums">
							ช่วงราคาประมาณการ {priceRangeLabel}
						</span>
					</div>

					<p className="text-sm leading-relaxed text-foreground">
						{itemsSummary}
					</p>

					<p className="text-xs leading-relaxed text-muted-foreground tabular-nums">
						ผู้จัดทำ: {estimate.createdByName} · ยืนราคาถึงวันที่ {validUntilLabel}
						{estimate.notes ? ` · หมายเหตุ: ${estimate.notes}` : ""}
					</p>
				</div>

				<div className="flex flex-wrap items-center gap-2">
					{canPresentToOwner ? (
						<Button
							type="button"
							size="xs"
							variant="outline"
							className={BUTTON_TRANSLUCENT_HOVER}
							disabled={isUpdatingStatus}
							onClick={presentToOwner}
						>
							<Send data-icon="inline-start" aria-hidden="true" />
							<span>เสนอเจ้าของพิจารณา</span>
						</Button>
					) : null}

					{canRecordOwnerDecision ? (
						<>
							<Button
								type="button"
								size="xs"
								variant="outline"
								className={BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER}
								disabled={isUpdatingStatus}
								onClick={declineEstimate}
							>
								<X data-icon="inline-start" aria-hidden="true" />
								<span>เจ้าของไม่ตกลง</span>
							</Button>
							<Button
								type="button"
								size="xs"
								disabled={isUpdatingStatus}
								onClick={acceptEstimate}
							>
								<Check data-icon="inline-start" aria-hidden="true" />
								<span>เจ้าของตกลงรับการรักษา</span>
							</Button>
						</>
					) : null}

					{canCreateLinkedConsent ? (
						<Button
							type="button"
							size="xs"
							variant="ghost"
							className={BUTTON_TRANSLUCENT_HOVER}
							onClick={createLinkedConsent}
						>
							<FilePlus2 data-icon="inline-start" aria-hidden="true" />
							<span>สร้างใบยินยอมเชื่อมใบนี้</span>
						</Button>
					) : null}
				</div>
			</div>
		</Item>
	);
}
