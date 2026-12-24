import { ArrowRight, ClipboardList } from "lucide-react";
import { useEncounterOrdersSummaryCard } from "#/client/features/encounters/hooks/use-encounter-orders-summary-card";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardContent,
	AppCardDescription,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemGroup,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";

export function EncounterOrdersSummaryCard() {
	const { summaryRows, jumpToTab } = useEncounterOrdersSummaryCard();

	return (
		<AppCard>
			<AppCardHeader>
				<AppCardTitle>
					<ClipboardList className="size-4 text-primary" aria-hidden="true" />
					<span>สรุปรายการตรวจและการรักษาในเคส</span>
				</AppCardTitle>
				<AppCardDescription className="leading-relaxed">
					ภาพรวมคำสั่งตรวจ ยา หัตถการ และเอกสารที่เชื่อมโยงกับเคสนี้ —
					กดเพื่อสลับไปยังแท็บที่ต้องการทันที
				</AppCardDescription>
			</AppCardHeader>

			<AppCardContent className="flex flex-col gap-2">
				<ItemGroup className="gap-2">
					{summaryRows.map((row) => (
						<Item
							key={row.tabId}
							variant="outline"
							size="xs"
							className="gap-2 p-3"
						>
							<ItemContent className="gap-1">
								<ItemTitle className="text-sm">{row.label}</ItemTitle>
							</ItemContent>
							<ItemActions className="gap-2">
								{row.tone === "success" ? (
									<SuccessBadge className="tabular-nums">
										{row.badgeText}
									</SuccessBadge>
								) : row.tone === "negative" ? (
									<NegativeBadge className="tabular-nums">
										{row.badgeText}
									</NegativeBadge>
								) : row.tone === "warning" ? (
									<WarningBadge className="tabular-nums">
										{row.badgeText}
									</WarningBadge>
								) : row.tone === "info" ? (
									<InfoBadge className="tabular-nums">
										{row.badgeText}
									</InfoBadge>
								) : (
									<GhostBadge className="tabular-nums">
										{row.badgeText}
									</GhostBadge>
								)}
								<Button
									type="button"
									variant="ghost"
									size="icon-xs"
									aria-label={`เปิดแท็บ${row.label}`}
									onClick={() => jumpToTab(row.tabId)}
								>
									<ArrowRight aria-hidden="true" />
								</Button>
							</ItemActions>
						</Item>
					))}
				</ItemGroup>
			</AppCardContent>
		</AppCard>
	);
}
