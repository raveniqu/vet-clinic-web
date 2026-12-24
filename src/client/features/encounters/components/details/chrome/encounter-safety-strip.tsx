import { ChevronDown, ChevronUp, ShieldCheck } from "lucide-react";
import { useEncounterSafetyStrip } from "#/client/features/encounters/hooks/use-encounter-safety-strip";
import { AppAlert } from "#/client/shared/components/app-alert";
import { SuccessBadge } from "#/client/shared/components/app-badge";
import {
	AppButtonLink,
	BUTTON_TRANSLUCENT_HOVER,
} from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "#/client/shared/shadcn/components/ui/collapsible";
import {
	Item,
	ItemActions,
	ItemContent,
} from "#/client/shared/shadcn/components/ui/item";

export function EncounterSafetyStrip() {
	const {
		mode,
		primaryWarning,
		highlightedSecondary,
		collapsedWarnings,
		hasCollapsedWarnings,
		expanded,
		setExpanded,
		canOneClickConfirmClear,
		confirmClearSafety,
		isConfirmingSafety,
		goToSafetyTab,
		shortcutButtonLabel,
		hasIncompleteEmergencyProfile,
		canNavigateOwnerProfile,
		ownerId,
		safetyReviewedByName,
	} = useEncounterSafetyStrip();

	if (mode === "clear" || !primaryWarning) {
		return (
			<Item
				variant="muted"
				className="col-span-full flex-row flex-wrap items-center justify-between gap-3 px-4 py-2"
			>
				<ItemContent className="flex-row flex-wrap items-center gap-2">
					<SuccessBadge>
						<ShieldCheck className="size-3" aria-hidden="true" />
						<span>ไม่มีประวัติแพ้ยาและอาหาร</span>
					</SuccessBadge>
					<SuccessBadge>ไม่มีโรคประจำตัว</SuccessBadge>
					{safetyReviewedByName ? (
						<span className="text-xs text-muted-foreground">
							ทบทวนล่าสุดโดย {safetyReviewedByName}
						</span>
					) : null}
				</ItemContent>
				<ItemActions>
					<Button
						type="button"
						size="xs"
						variant="ghost"
						onClick={goToSafetyTab}
					>
						<span>ดูโปรไฟล์ความปลอดภัย</span>
					</Button>
				</ItemActions>
			</Item>
		);
	}

	return (
		<div className="col-span-full">
			<AppAlert
				alertType={mode}
				title={
					mode === "negative"
						? "คำเตือนความปลอดภัยทางคลินิก"
						: "ข้อมูลความปลอดภัยและการคัดกรองแรกรับ"
				}
				description={
					<div className="flex flex-col gap-2">
						<p className="mb-0! text-base leading-relaxed font-medium">
							<span>{primaryWarning.label}</span>
							<span> — </span>
							<span>{primaryWarning.detail}</span>
						</p>

						{highlightedSecondary ? (
							<p className="mb-0! flex items-center gap-1 text-sm leading-relaxed">
								<span className="font-medium">
									{highlightedSecondary.label}
								</span>
								<span> — </span>
								<span>{highlightedSecondary.detail}</span>
							</p>
						) : null}

						{hasCollapsedWarnings ? (
							<Collapsible open={expanded} onOpenChange={setExpanded}>
								<CollapsibleTrigger
									render={
										<Button
											type="button"
											size="xs"
											variant="ghost"
											className={BUTTON_TRANSLUCENT_HOVER}
										>
											{expanded ? (
												<ChevronUp aria-hidden="true" />
											) : (
												<ChevronDown aria-hidden="true" />
											)}
											<span className="tabular-nums">
												{expanded
													? "ซ่อนคำเตือนเพิ่มเติม"
													: `ดูคำเตือนเพิ่มเติมอีก ${collapsedWarnings.length} รายการ`}
											</span>
										</Button>
									}
								/>
								<CollapsibleContent className="mt-2 flex flex-col gap-1">
									{collapsedWarnings.map((item) => (
										<p key={item.id} className="mb-0! text-sm leading-relaxed">
											<span className="font-medium">{item.label}:</span>{" "}
											<span>{item.detail}</span>
										</p>
									))}
								</CollapsibleContent>
							</Collapsible>
						) : null}
					</div>
				}
				actions={
					<div className="flex flex-wrap items-center gap-2 pt-1">
						{canOneClickConfirmClear ? (
							<Button
								type="button"
								size="xs"
								variant="outline"
								disabled={isConfirmingSafety}
								onClick={() => void confirmClearSafety()}
							>
								<ShieldCheck aria-hidden="true" />
								<span>ยืนยันไม่มีประวัติแพ้ / โรคประจำตัว</span>
							</Button>
						) : null}

						<Button
							type="button"
							size="xs"
							variant="ghost"
							className={BUTTON_TRANSLUCENT_HOVER}
							onClick={goToSafetyTab}
						>
							<span>{shortcutButtonLabel}</span>
						</Button>

						{hasIncompleteEmergencyProfile && canNavigateOwnerProfile ? (
							<AppButtonLink
								to="/owners/$ownerId"
								params={{ ownerId: String(ownerId) }}
								size="xs"
								variant="outline"
							>
								<span>เติมข้อมูลโปรไฟล์</span>
							</AppButtonLink>
						) : null}
					</div>
				}
			/>
		</div>
	);
}
