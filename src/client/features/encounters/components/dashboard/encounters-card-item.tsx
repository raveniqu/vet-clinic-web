import { Link } from "@tanstack/react-router";
import {
	CheckCircle2,
	Clock,
	ExternalLink,
	FileCheck2,
	Siren,
	Stethoscope,
	XCircle,
} from "lucide-react";
import { useEncounterCardItem } from "#/client/features/encounters/hooks/use-encounters-mobile";
import type { EncounterStatusBadgeTone } from "#/client/features/encounters/models/encounters-table.model";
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
import { Item } from "#/client/shared/shadcn/components/ui/item";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import type { EncounterStatusDto } from "#/shared/schemas/encounters/encounter-enums.schema";
import { EncounterRowActions } from "./encounter-row-actions";

const CARD_STATUS_BADGE_MAP: Record<
	EncounterStatusBadgeTone,
	typeof InfoBadge
> = {
	info: InfoBadge,
	warning: WarningBadge,
	success: SuccessBadge,
	negative: NegativeBadge,
};

const CARD_STATUS_ICON_MAP: Record<EncounterStatusDto, typeof Stethoscope> = {
	IN_PROGRESS: Stethoscope,
	WAITING_RESULTS: Clock,
	READY_FOR_DISCHARGE: FileCheck2,
	CLOSED: CheckCircle2,
	CANCELLED: XCircle,
};

export function EncountersCardItem() {
	const card = useEncounterCardItem();
	const StatusBadge = CARD_STATUS_BADGE_MAP[card.statusBadgeTone];
	const StatusIcon = CARD_STATUS_ICON_MAP[card.encounter.encounterStatus];

	return (
		<AppCard>
			<AppCardHeader className="items-start">
				<div className="flex min-w-0 flex-1 flex-col gap-2">
					<AppCardTitle className="flex flex-wrap items-center gap-2 text-base">
						{card.canOpenWorkspace ? (
							<Link
								to="/encounters/$encounterId"
								params={{ encounterId: String(card.encounterId) }}
								className="group/link inline-flex min-w-0 items-center gap-2 font-mono font-semibold text-foreground tabular-nums transition-colors hover:text-primary focus-visible:underline focus-visible:outline-hidden"
							>
								<span className="truncate">{card.encounterNumber}</span>
								<ExternalLink
									className="size-4 shrink-0 text-muted-foreground opacity-45 transition-opacity group-hover/link:text-primary group-hover/link:opacity-100"
									aria-hidden="true"
								/>
							</Link>
						) : (
							<span className="font-mono font-semibold text-foreground tabular-nums">
								{card.encounterNumber}
							</span>
						)}
					</AppCardTitle>
					<AppCardDescription className="flex flex-wrap items-center gap-1">
						{card.isEmergency ? (
							<NegativeBadge>
								<Siren aria-hidden="true" />
								<span>ฉุกเฉิน</span>
							</NegativeBadge>
						) : (
							<GhostBadge className="tabular-nums">
								{card.queueBadgeLabel}
							</GhostBadge>
						)}
						<StatusBadge>
							<StatusIcon aria-hidden="true" />
							<span>{card.statusLabel}</span>
						</StatusBadge>
					</AppCardDescription>
				</div>
				<AppCardAction>
					<EncounterRowActions />
				</AppCardAction>
			</AppCardHeader>

			<AppCardContent className="flex-col gap-3">
				<Item variant="muted" className="block p-3">
					<dl className="grid grid-cols-1 gap-2 text-sm">
						<div className="flex items-baseline justify-between gap-4">
							<dt className="shrink-0 text-xs text-muted-foreground">
								สัตว์เลี้ยง
							</dt>
							<dd className="min-w-0 truncate text-right font-medium text-foreground">
								{card.petSummaryLabel}
							</dd>
						</div>
						<div className="flex items-baseline justify-between gap-4">
							<dt className="shrink-0 text-xs text-muted-foreground">เจ้าของ</dt>
							<dd className="min-w-0 truncate text-right font-medium text-foreground">
								{card.ownerName}
							</dd>
						</div>
						<div className="flex items-baseline justify-between gap-4">
							<dt className="shrink-0 text-xs text-muted-foreground">
								ประเภทเคส
							</dt>
							<dd className="min-w-0 truncate text-right text-foreground">
								{card.encounterTypeLabel}
							</dd>
						</div>
						<div className="flex items-baseline justify-between gap-4">
							<dt className="shrink-0 text-xs text-muted-foreground">
								สัตวแพทย์
							</dt>
							<dd className="min-w-0 truncate text-right text-foreground">
								{card.veterinarianName}
							</dd>
						</div>
						<div className="flex items-baseline justify-between gap-4">
							<dt className="shrink-0 text-xs text-muted-foreground">
								เปิดเคสเมื่อ
							</dt>
							<dd className="min-w-0 truncate text-right text-foreground tabular-nums">
								{card.startedLabel} ({card.elapsedLabel})
							</dd>
						</div>
					</dl>
				</Item>

				{card.chiefComplaintLabel ? (
					<>
						<Separator />
						<p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
							{card.chiefComplaintLabel}
						</p>
					</>
				) : null}
			</AppCardContent>
		</AppCard>
	);
}
