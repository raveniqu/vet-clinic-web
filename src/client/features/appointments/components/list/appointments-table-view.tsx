import { cn } from "cn";
import { ShieldAlert } from "lucide-react";
import { AppointmentListRowProvider } from "#/client/features/appointments/contexts/appointment-list-row.context";
import { useAppointmentsTable } from "#/client/features/appointments/hooks/use-appointments-table";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import { AppDataTable } from "#/client/shared/components/app-data-table";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import { AppointmentListRowActions } from "./appointment-list-row-actions";
import { AppointmentsListEmpty } from "./appointments-list-empty";

export function AppointmentsTableView() {
	const { table, getRowPresentation, openDetailSheet } = useAppointmentsTable();

	return (
		<AppDataTable
			table={table}
			itemLabel="นัดหมาย"
			emptyState={<AppointmentsListEmpty />}
			renderCell={(cell) => {
				const appointment = cell.row.original;
				const rowView = getRowPresentation(appointment);

				if (cell.column.id === "schedule") {
					return (
						<button
							type="button"
							onClick={() => openDetailSheet(appointment.appointmentId)}
							className="flex flex-col items-start gap-2 text-left transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
						>
							<span className="text-sm font-semibold text-foreground tabular-nums">
								{rowView.dateLabel} · {rowView.timeRangeLabel}
							</span>
							<span className="font-mono text-xs text-muted-foreground">
								{appointment.appointmentNumber}
							</span>
						</button>
					);
				}

				if (cell.column.id === "patient") {
					return (
						<div className="flex flex-col gap-2">
							<div className="flex items-center gap-2">
								<AppSpeciesIcon
									code={appointment.speciesGroup}
									className="size-4 shrink-0 text-primary"
								/>
								<span className="text-sm font-semibold text-foreground">
									{appointment.petName}
								</span>
								<span className="text-xs text-muted-foreground">
									({appointment.breedName})
								</span>
							</div>
							<div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
								<span>{appointment.ownerName}</span>
								<span className="font-mono tabular-nums">
									{rowView.formattedPhone}
								</span>
								{!appointment.ownerAppointmentConsent ? (
									<GhostBadge>
										<ShieldAlert aria-hidden="true" />
										<span>งดแจ้งเตือน PDPA</span>
									</GhostBadge>
								) : null}
							</div>
						</div>
					);
				}

				if (cell.column.id === "typeAndServices") {
					return (
						<div className="flex max-w-64 flex-col gap-2">
							<div className="flex items-center gap-2">
								<span
									className={cn(
										"size-2 shrink-0 rounded-full",
										rowView.typeMeta.badgeDotClass,
									)}
									aria-hidden="true"
								/>
								<span className="text-sm font-medium text-foreground">
									{rowView.typeLabel}
								</span>
							</div>
							<span className="truncate text-xs text-muted-foreground">
								{rowView.primaryServiceSummary}
							</span>
							{appointment.appointmentReason ? (
								<span className="truncate text-xs leading-relaxed text-muted-foreground">
									{appointment.appointmentReason}
								</span>
							) : null}
						</div>
					);
				}

				if (cell.column.id === "veterinarian") {
					return appointment.veterinarianId === null ? (
						<WarningBadge>{rowView.vetShortName}</WarningBadge>
					) : (
						<span className="text-sm text-foreground">
							{rowView.vetDisplayName}
						</span>
					);
				}

				if (cell.column.id === "confirmation") {
					return (
						<div className="flex flex-col items-start gap-2">
							{rowView.confirmationMeta.tone === "warning" ? (
								<WarningBadge>{rowView.confirmationMeta.label}</WarningBadge>
							) : rowView.confirmationMeta.tone === "success" ? (
								<SuccessBadge>{rowView.confirmationMeta.label}</SuccessBadge>
							) : rowView.confirmationMeta.tone === "negative" ? (
								<NegativeBadge>{rowView.confirmationMeta.label}</NegativeBadge>
							) : (
								<GhostBadge>{rowView.confirmationMeta.label}</GhostBadge>
							)}
							<span className="text-xs text-muted-foreground">
								จองผ่าน{rowView.bookingChannelLabel}
							</span>
						</div>
					);
				}

				if (cell.column.id === "status") {
					return (
						<div className="flex flex-wrap items-center gap-2">
							{rowView.bookingMeta.tone === "warning" ? (
								<WarningBadge>{rowView.bookingMeta.label}</WarningBadge>
							) : rowView.bookingMeta.tone === "info" ? (
								<InfoBadge>{rowView.bookingMeta.label}</InfoBadge>
							) : rowView.bookingMeta.tone === "success" ? (
								<SuccessBadge>{rowView.bookingMeta.label}</SuccessBadge>
							) : rowView.bookingMeta.tone === "negative" ? (
								<NegativeBadge>{rowView.bookingMeta.label}</NegativeBadge>
							) : (
								<GhostBadge>{rowView.bookingMeta.label}</GhostBadge>
							)}
							{appointment.linkedQueueNumber ? (
								<InfoBadge className="font-mono">
									{appointment.linkedQueueNumber}
								</InfoBadge>
							) : null}
						</div>
					);
				}

				if (cell.column.id === "actions") {
					return (
						<AppointmentListRowProvider appointment={appointment}>
							<AppointmentListRowActions />
						</AppointmentListRowProvider>
					);
				}

				return <table.FlexRender cell={cell} />;
			}}
		/>
	);
}
