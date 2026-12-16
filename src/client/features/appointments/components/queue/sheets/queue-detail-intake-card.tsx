import {
	Ban,
	ClipboardList,
	Stethoscope,
	StickyNote,
	UsersRoundCollaboration,
} from "lucide-react";
import { useQueueDetailIntake } from "#/client/features/appointments/hooks/queue/use-queue-detail-intake";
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
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Item, ItemContent } from "#/client/shared/shadcn/components/ui/item";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

const ENCOUNTER_BADGE_MAP = {
	info: InfoBadge,
	warning: WarningBadge,
	success: SuccessBadge,
	negative: NegativeBadge,
} as const;

export function QueueDetailIntakeCard() {
	const isMobile = useIsMobile();

	const {
		selectedEntry,
		vetDisplayName,
		vetLicenseNumber,
		hasUnassignedVet,
		canAssignVet,
		handleOpenAssignVet,
		encounterMeta,
		encounterStartedLabel,
		encounterClosedLabel,
	} = useQueueDetailIntake();

	if (!selectedEntry) {
		return null;
	}

	const EncounterBadge = encounterMeta
		? ENCOUNTER_BADGE_MAP[encounterMeta.tone]
		: null;

	return (
		<AppCard>
			<AppCardHeader>
				<AppCardTitle>
					<ClipboardList
						className="size-4 shrink-0 stroke-primary"
						aria-hidden="true"
					/>
					<span>อาการเบื้องต้นและสัตวแพทย์ผู้ดูแล</span>
				</AppCardTitle>
				<AppCardDescription>
					ข้อมูลการคัดกรองเบื้องต้นและสถานะการดูแลในห้องตรวจ
				</AppCardDescription>
				{canAssignVet ? (
					<AppCardAction>
						<Button
							type="button"
							variant="ghost"
							size={isMobile ? "xs" : "sm"}
							onClick={handleOpenAssignVet}
							className={BUTTON_TRANSLUCENT_HOVER}
						>
							<UsersRoundCollaboration className="size-4" aria-hidden="true" />
							<span>
								{hasUnassignedVet ? "มอบหมายสัตวแพทย์" : "เปลี่ยนสัตวแพทย์"}
							</span>
						</Button>
					</AppCardAction>
				) : null}
			</AppCardHeader>

			<AppCardContent className="gap-4">
				<div className="flex flex-col gap-1">
					<span className="text-xs font-medium text-muted-foreground">
						อาการเบื้องต้น / สาเหตุที่มาคลินิก
					</span>
					<p className="text-sm leading-relaxed text-foreground">
						{selectedEntry.visitReason}
					</p>
				</div>

				<Item variant="muted" size="xs" className="gap-3 px-3 py-3">
					<ItemContent className="gap-1">
						<div className="flex flex-wrap items-center justify-between gap-2">
							<span className="inline-flex items-center gap-2 text-sm font-medium text-foreground">
								<Stethoscope
									className="size-4 shrink-0 text-primary"
									aria-hidden="true"
								/>
								<span>{vetDisplayName}</span>
							</span>
							{hasUnassignedVet ? (
								<WarningBadge>ยังไม่ระบุสัตวแพทย์</WarningBadge>
							) : vetLicenseNumber ? (
								<GhostBadge>{vetLicenseNumber}</GhostBadge>
							) : null}
						</div>
					</ItemContent>
				</Item>

				{selectedEntry.notes ? (
					<div className="flex flex-col gap-1">
						<span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
							<StickyNote className="size-4" aria-hidden="true" />
							<span>หมายเหตุเพิ่มเติม</span>
						</span>
						<p className="text-sm leading-relaxed text-foreground">
							{selectedEntry.notes}
						</p>
					</div>
				) : null}

				{selectedEntry.queueStatus === "CANCELLED" &&
				selectedEntry.cancellationReason ? (
					<div className="flex flex-col gap-1">
						<span className="inline-flex items-center gap-1 text-xs font-medium text-destructive">
							<Ban className="size-4" aria-hidden="true" />
							<span>สาเหตุการยกเลิกคิว</span>
						</span>
						<p className="text-sm leading-relaxed text-destructive">
							{selectedEntry.cancellationReason}
						</p>
					</div>
				) : null}

				{selectedEntry.linkedEncounter && encounterMeta && EncounterBadge ? (
					<Item variant="outline" size="xs" className="gap-3 px-3 py-3">
						<ItemContent className="gap-1">
							<div className="flex flex-wrap items-center justify-between gap-2">
								<span className="font-mono text-xs font-semibold text-foreground">
									OPD {selectedEntry.linkedEncounter.encounterNumber}
								</span>
								<EncounterBadge>{encounterMeta.label}</EncounterBadge>
							</div>
							<p className="text-xs leading-relaxed text-muted-foreground">
								เริ่มตรวจ {encounterStartedLabel}
								{encounterClosedLabel
									? ` · ปิดเวชระเบียน ${encounterClosedLabel}`
									: ""}
							</p>
						</ItemContent>
					</Item>
				) : null}
			</AppCardContent>
		</AppCard>
	);
}
