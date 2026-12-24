import { HeartPulse, Plus, RefreshCw, ShieldCheck } from "lucide-react";
import { useEncounterChronicConditionsCard } from "#/client/features/encounters/hooks/use-encounter-chronic-conditions-card";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardDescription,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { AppCollapsibleArchivedFooter } from "#/client/shared/components/app-collapsible-archived-footer";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import {
	formatConditionSeverityLabel,
	formatConditionStatusLabel,
	formatDataSourceLabel,
	formatSafetyShortDate,
} from "#/client/shared/helpers/clinical-safety-display.helper";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";

export function EncounterChronicConditionsCard() {
	const {
		conditionAssessmentStatus,
		activeConditions,
		resolvedFooterItems,
		canAddCondition,
		canVerifyOrResolveSafetyItem,
		isVetAssistantMode,
		openConditionSheet,
		openConditionStatusDialog,
	} = useEncounterChronicConditionsCard();

	return (
		<AppCard className="h-full">
			<AppCardHeader>
				<AppCardTitle className="flex flex-wrap items-center gap-2">
					<HeartPulse
						className="size-4 shrink-0 text-primary"
						aria-hidden="true"
					/>
					<span>โรคประจำตัวและโรคเรื้อรัง</span>
					{conditionAssessmentStatus === "HAS_CONDITIONS" ? (
						<InfoBadge className="tabular-nums">
							กำลังติดตาม {activeConditions.length} รายการ
						</InfoBadge>
					) : conditionAssessmentStatus === "NO_KNOWN_CONDITIONS" ? (
						<SuccessBadge>ยืนยันไม่มีโรคประจำตัว</SuccessBadge>
					) : (
						<WarningBadge>ยังไม่ประเมินโรคประจำตัว</WarningBadge>
					)}
				</AppCardTitle>
				{isVetAssistantMode && canAddCondition ? (
					<AppCardDescription className="flex flex-wrap items-center gap-2 text-sm leading-relaxed">
						<span className="text-xs text-muted-foreground">
							ผู้ช่วยฯ เพิ่มได้เฉพาะสถานะรอยืนยัน
						</span>
					</AppCardDescription>
				) : null}
				{canAddCondition ? (
					<AppCardAction>
						<Button
							type="button"
							size="xs"
							variant="ghost"
							className={BUTTON_TRANSLUCENT_HOVER}
							onClick={openConditionSheet}
						>
							<Plus data-icon="inline-start" aria-hidden="true" />
							<span>เพิ่มโรคประจำตัว</span>
						</Button>
					</AppCardAction>
				) : null}
			</AppCardHeader>

			<AppCardContent className="flex flex-1 flex-col gap-3">
				{activeConditions.length === 0 ? (
					<div className="flex items-center gap-3 rounded-xl bg-muted p-3 text-sm leading-relaxed text-muted-foreground">
						<ShieldCheck
							className="size-5 shrink-0 text-primary"
							aria-hidden="true"
						/>
						<span>ยังไม่มีรายการโรคประจำตัวหรือภาวะเรื้อรังที่ต้องติดตาม</span>
					</div>
				) : (
					<ItemGroup className="gap-3">
						{activeConditions.map((condition) => (
							<Item
								key={condition.conditionId}
								variant="muted"
								className="gap-3"
							>
								<ItemContent className="min-w-0 gap-2">
									<ItemTitle className="flex-wrap gap-2 p-px">
										<span className="text-base">{condition.conditionName}</span>
										{condition.severity === "SEVERE" ? (
											<NegativeBadge>
												{formatConditionSeverityLabel(condition.severity)}
											</NegativeBadge>
										) : condition.severity === "MODERATE" ? (
											<WarningBadge>
												{formatConditionSeverityLabel(condition.severity)}
											</WarningBadge>
										) : (
											<GhostBadge>
												{formatConditionSeverityLabel(condition.severity)}
											</GhostBadge>
										)}
										{condition.conditionStatus === "ACTIVE" ? (
											<InfoBadge>
												{formatConditionStatusLabel(condition.conditionStatus)}
											</InfoBadge>
										) : condition.conditionStatus === "CONTROLLED" ? (
											<SuccessBadge>
												{formatConditionStatusLabel(condition.conditionStatus)}
											</SuccessBadge>
										) : condition.conditionStatus === "SUSPECTED" ? (
											<WarningBadge>
												{formatConditionStatusLabel(condition.conditionStatus)}
											</WarningBadge>
										) : (
											<GhostBadge>
												{formatConditionStatusLabel(condition.conditionStatus)}
											</GhostBadge>
										)}
										<GhostBadge>
											{formatDataSourceLabel(condition.dataSource)}
										</GhostBadge>
									</ItemTitle>

									<ItemDescription className="line-clamp-none text-sm leading-relaxed">
										{condition.managementNotes}
									</ItemDescription>

									<div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground tabular-nums">
										<span>
											{condition.diagnosedDate
												? `วินิจฉัยเมื่อ ${formatSafetyShortDate(condition.diagnosedDate)}`
												: `บันทึกโดย ${condition.recordedByName}`}
											{condition.diagnosedByName
												? ` · ${condition.diagnosedByName}`
												: ""}
											{condition.externalClinicName
												? ` (${condition.externalClinicName})`
												: ""}
											{condition.encounterCode
												? ` · ${condition.encounterCode}`
												: ""}
										</span>
										{canVerifyOrResolveSafetyItem ? (
											<Button
												type="button"
												size="xs"
												variant="outline"
												onClick={() =>
													openConditionStatusDialog({
														condition,
														nextStatus:
															condition.conditionStatus === "SUSPECTED"
																? "ACTIVE"
																: "CONTROLLED",
													})
												}
											>
												<RefreshCw
													data-icon="inline-start"
													aria-hidden="true"
												/>
												<span>อัปเดตสถานะ</span>
											</Button>
										) : null}
									</div>
								</ItemContent>
							</Item>
						))}
					</ItemGroup>
				)}
			</AppCardContent>

			<AppCollapsibleArchivedFooter
				triggerPrefix="แสดงโรคที่รักษาหายหรือสิ้นสุดแล้ว"
				items={resolvedFooterItems}
			/>
		</AppCard>
	);
}
