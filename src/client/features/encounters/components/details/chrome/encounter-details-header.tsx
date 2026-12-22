import { Siren, Undo2 } from "lucide-react";
import { useEncounterDetailsHeader } from "#/client/features/encounters/hooks/use-encounter-details-header";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	AppDashboardActions,
	AppDashboardDescription,
	AppDashboardHeader,
	AppDashboardTitle,
} from "#/client/shared/components/app-dashboard";
import {
	AppButtonLink,
	BUTTON_TRANSLUCENT_HOVER,
} from "#/client/shared/components/app-link";
import { EncounterHeaderActions } from "./encounter-header-actions";

export function EncounterDetailsHeader() {
	const {
		encounter,
		statusMeta,
		encounterTypeLabel,
		startedLabel,
		elapsedLabel,
		hasQueue,
		isMobile,
	} = useEncounterDetailsHeader();

	return (
		<>
			{!isMobile ? (
				<AppButtonLink
					to="/encounters"
					size="xs"
					variant="ghost"
					className={`w-fit ${BUTTON_TRANSLUCENT_HOVER}`}
				>
					<Undo2 aria-hidden="true" />
					<span>กลับไปหน้าห้องตรวจ OPD</span>
				</AppButtonLink>
			) : null}

			<AppDashboardHeader>
				<AppDashboardTitle
					asChild
					className="line-clamp-none flex min-w-0 flex-wrap items-center gap-2"
				>
					<h1 className="truncate py-2 font-mono tabular-nums">
						{encounter.encounterNumber}
					</h1>

					{statusMeta.badgeTone === "info" ? (
						<InfoBadge>{statusMeta.label}</InfoBadge>
					) : statusMeta.badgeTone === "warning" ? (
						<WarningBadge>{statusMeta.label}</WarningBadge>
					) : statusMeta.badgeTone === "success" ? (
						<SuccessBadge>{statusMeta.label}</SuccessBadge>
					) : (
						<NegativeBadge>{statusMeta.label}</NegativeBadge>
					)}

					{encounter.isEmergency ? (
						<NegativeBadge>
							<Siren className="size-3" aria-hidden="true" />
							<span>ฉุกเฉิน</span>
						</NegativeBadge>
					) : null}

					{hasQueue ? (
						<InfoBadge className="font-mono tabular-nums">
							คิว {encounter.queueNumber}
						</InfoBadge>
					) : (
						<WarningBadge>เปิดเคสตรง</WarningBadge>
					)}

					<GhostBadge>{encounterTypeLabel}</GhostBadge>
				</AppDashboardTitle>

				<AppDashboardDescription className="text-sm leading-relaxed">
					<span>
						อาการสำคัญ: {encounter.chiefComplaint ?? "ยังไม่ระบุอาการสำคัญ"}
					</span>
					<span> · </span>
					<span>{encounter.veterinarianName}</span>
					<span> · </span>
					<span className="tabular-nums">
						เริ่ม {startedLabel} ({elapsedLabel})
					</span>
				</AppDashboardDescription>

				<AppDashboardActions>
					<EncounterHeaderActions />
				</AppDashboardActions>
			</AppDashboardHeader>
		</>
	);
}
