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
		secondaryWarnings,
		hasSecondaryWarnings,
		isMobile,
		mobileExpanded,
		setMobileExpanded,
		canOneClickConfirmClear,
		confirmClearSafety,
		isConfirmingSafety,
		goToSafetyTab,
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
						<span>NKDA · ไม่มีประวัติแพ้ยา/อาหาร</span>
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
						<span>ดูประวัติความปลอดภัย</span>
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

						{hasSecondaryWarnings && isMobile ? (
							<Collapsible
								open={mobileExpanded}
								onOpenChange={setMobileExpanded}
							>
								<CollapsibleTrigger
									render={
										<Button type="button" size="xs" variant="ghost">
											{mobileExpanded ? (
												<ChevronUp aria-hidden="true" />
											) : (
												<ChevronDown aria-hidden="true" />
											)}
											<span>
												{mobileExpanded
													? "ซ่อนรายละเอียดเพิ่มเติม"
													: `ดูอีก ${secondaryWarnings.length} รายการ`}
											</span>
										</Button>
									}
								/>
								<CollapsibleContent className="mt-2 flex flex-col gap-1">
									{secondaryWarnings.map((item) => (
										<p
											key={item.id}
											className="mb-0! text-base leading-relaxed"
										>
											<span className="font-medium">{item.label}:</span>{" "}
											<span>{item.detail}</span>
										</p>
									))}
								</CollapsibleContent>
							</Collapsible>
						) : hasSecondaryWarnings ? (
							<div className="flex flex-col gap-1">
								{secondaryWarnings.map((item) => (
									<p key={item.id} className="mb-0! text-base leading-relaxed">
										<span className="font-medium">{item.label}:</span>{" "}
										<span>{item.detail}</span>
									</p>
								))}
							</div>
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
							<span>คัดแยก &amp; บันทึกใน Tab 2</span>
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
