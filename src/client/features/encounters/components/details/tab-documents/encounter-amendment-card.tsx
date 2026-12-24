import { Lock } from "lucide-react";
import { useEncounterAmendmentCard } from "#/client/features/encounters/hooks/use-encounter-amendment-card";
import { GhostBadge, InfoBadge } from "#/client/shared/components/app-badge";
import { Item } from "#/client/shared/shadcn/components/ui/item";

export function EncounterAmendmentCard() {
	const { amendment, targetSectionLabel, createdAtLabel } =
		useEncounterAmendmentCard();

	return (
		<Item variant="muted" className="flex-col items-stretch gap-3 p-4">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<div className="flex flex-wrap items-center gap-2">
					<InfoBadge>{targetSectionLabel}</InfoBadge>
					<GhostBadge className="gap-1">
						<Lock className="size-3" aria-hidden="true" />
						<span>บันทึกถาวร</span>
					</GhostBadge>
				</div>
				<span className="text-xs text-muted-foreground tabular-nums">
					บันทึกโดย {amendment.amendedByName} · {createdAtLabel}
				</span>
			</div>

			<div className="flex flex-col gap-1">
				<p className="text-xs font-medium text-muted-foreground">
					เหตุผลในการบันทึกแก้ไขเพิ่มเติม
				</p>
				<p className="text-sm leading-relaxed font-medium text-foreground">
					{amendment.amendmentReason}
				</p>
			</div>

			<div className="flex flex-col gap-1">
				<p className="text-xs font-medium text-muted-foreground">
					เนื้อหาที่เพิ่มเติมต่อท้าย
				</p>
				<p className="text-sm leading-relaxed whitespace-pre-line text-foreground">
					{amendment.amendmentContent}
				</p>
			</div>
		</Item>
	);
}
