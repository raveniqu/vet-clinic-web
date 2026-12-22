import { Link } from "@tanstack/react-router";
import {
	CheckCircle2,
	Clock,
	Dot,
	ExternalLink,
	FileCheck2,
	Siren,
	Stethoscope,
	XCircle,
} from "lucide-react";
import { EncounterRowProvider } from "#/client/features/encounters/contexts/encounter-row.context";
import { useEncountersTable } from "#/client/features/encounters/hooks/use-encounters-table";
import type { EncounterStatusBadgeTone } from "#/client/features/encounters/models/encounters-table.model";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import { AppDataTable } from "#/client/shared/components/app-data-table";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import type { EncounterStatusDto } from "#/shared/schemas/encounters/encounter-enums.schema";
import { EncounterRowActions } from "./encounter-row-actions";
import { EncountersTableEmpty } from "./encounters-table-empty";

const STATUS_BADGE_MAP: Record<EncounterStatusBadgeTone, typeof InfoBadge> = {
	info: InfoBadge,
	warning: WarningBadge,
	success: SuccessBadge,
	negative: NegativeBadge,
};

const SAFETY_BADGE_MAP = {
	success: SuccessBadge,
	warning: WarningBadge,
	negative: NegativeBadge,
	ghost: GhostBadge,
} as const;

const STATUS_ICON_MAP: Record<EncounterStatusDto, typeof Stethoscope> = {
	IN_PROGRESS: Stethoscope,
	WAITING_RESULTS: Clock,
	READY_FOR_DISCHARGE: FileCheck2,
	CLOSED: CheckCircle2,
	CANCELLED: XCircle,
};

export function EncountersTableView() {
	const {
		table,
		rowPresentationById,
		totalItems,
		isLoading,
		isFetching,
		isError,
		refetch,
	} = useEncountersTable();

	if (isError) {
		return (
			<div className="col-span-full">
				<AppAlert
					alertType="negative"
					title="ไม่สามารถโหลดรายการเคสตรวจรักษาได้"
					description="เกิดข้อผิดพลาดระหว่างโหลดข้อมูลรายการเคส กรุณาลองใหม่อีกครั้ง"
					actions={
						<Button type="button" size="sm" variant="outline" onClick={refetch}>
							ลองโหลดใหม่
						</Button>
					}
				/>
			</div>
		);
	}

	return (
		<div className="col-span-full">
			<AppDataTable
				table={table}
				isLoading={isLoading}
				isFetchingPlaceholder={isFetching && totalItems > 0}
				itemLabel="เคสตรวจรักษา"
				horizontalScrollFade
				emptyState={<EncountersTableEmpty />}
				renderCell={(cell) => {
					const item = cell.row.original;
					const rowView = rowPresentationById.get(item.encounterId);
					if (!rowView) {
						return <table.FlexRender cell={cell} />;
					}

					if (cell.column.id === "encounter") {
						return (
							<div className="flex flex-col gap-1">
								{rowView.canOpenWorkspace ? (
									<Link
										to="/encounters/$encounterId"
										params={{ encounterId: String(item.encounterId) }}
										className="inline-flex min-w-0 items-center gap-2 text-sm font-semibold text-foreground tabular-nums transition-colors group-hover/row:text-primary focus-visible:underline focus-visible:outline-hidden"
									>
										<span className="truncate">{rowView.encounterNumber}</span>
										<ExternalLink
											className="size-4 shrink-0 text-muted-foreground opacity-45 transition-opacity group-hover/row:text-primary group-hover/row:opacity-100"
											aria-hidden="true"
										/>
									</Link>
								) : (
									<span className="text-sm font-semibold text-foreground tabular-nums">
										{rowView.encounterNumber}
									</span>
								)}
								<div className="flex flex-wrap items-center gap-1">
									{rowView.isEmergency ? (
										<NegativeBadge>
											<Siren aria-hidden="true" />
											<span>ฉุกเฉิน</span>
										</NegativeBadge>
									) : (
										<GhostBadge className="tabular-nums">
											{rowView.queueBadgeLabel}
										</GhostBadge>
									)}
								</div>
							</div>
						);
					}

					if (cell.column.id === "petOwner") {
						return (
							<div className="flex min-w-0 flex-col gap-1">
								<div className="flex flex-wrap items-center gap-0">
									<span className="font-semibold text-foreground">
										{rowView.petName}
									</span>
									<Dot className="stroke-muted-foreground" />
									<span className="text-sm text-muted-foreground tabular-nums">
										{rowView.petSecondaryLabel}
									</span>
								</div>
								<span className="truncate text-xs text-muted-foreground">
									{rowView.ownerName}
								</span>
							</div>
						);
					}

					if (cell.column.id === "encounterType") {
						return (
							<span className="text-sm text-foreground">
								{rowView.encounterTypeLabel}
							</span>
						);
					}

					if (cell.column.id === "veterinarian") {
						return (
							<span className="text-sm text-foreground">
								{rowView.veterinarianName}
							</span>
						);
					}

					if (cell.column.id === "status") {
						const BadgeComponent = STATUS_BADGE_MAP[rowView.statusBadgeTone];
						const StatusIcon = STATUS_ICON_MAP[item.encounterStatus];
						return (
							<BadgeComponent>
								<StatusIcon aria-hidden="true" />
								<span>{rowView.statusLabel}</span>
							</BadgeComponent>
						);
					}

					if (cell.column.id === "timing") {
						return (
							<div className="flex flex-col gap-1">
								<span className="text-sm font-medium text-foreground tabular-nums">
									{rowView.startedLabel}
								</span>
								<span className="text-xs text-muted-foreground tabular-nums">
									{rowView.elapsedLabel}
								</span>
							</div>
						);
					}

					if (cell.column.id === "chiefComplaint") {
						return (
							<p className="line-clamp-2 max-w-xs text-sm leading-relaxed text-foreground">
								{rowView.chiefComplaintLabel}
							</p>
						);
					}

					if (cell.column.id === "safetyAssessment") {
						const SafetyBadge = SAFETY_BADGE_MAP[rowView.safetyTone];
						return <SafetyBadge>{rowView.safetyLabel}</SafetyBadge>;
					}

					if (cell.column.id === "closedAt") {
						return (
							<span className="text-xs text-muted-foreground tabular-nums">
								{rowView.closedAtLabel}
							</span>
						);
					}

					if (cell.column.id === "actions") {
						return (
							<EncounterRowProvider encounter={item}>
								<EncounterRowActions />
							</EncounterRowProvider>
						);
					}

					return <table.FlexRender cell={cell} />;
				}}
			/>
		</div>
	);
}
