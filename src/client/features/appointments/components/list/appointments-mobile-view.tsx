import { cn } from "cn";
import { ShieldAlert, Stethoscope } from "lucide-react";
import { AppointmentListRowProvider } from "#/client/features/appointments/contexts/appointment-list-row.context";
import { useAppointmentsTable } from "#/client/features/appointments/hooks/use-appointments-table";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import { AppPagination } from "#/client/shared/components/app-pagination";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/client/shared/shadcn/components/ui/card";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import { AppointmentListRowActions } from "./appointment-list-row-actions";
import { AppointmentsListEmpty } from "./appointments-list-empty";

export function AppointmentsMobileView() {
	const {
		rowCards,
		totalItems,
		totalPages,
		currentPage,
		canGoPrevious,
		canGoNext,
		goToPage,
		goToPreviousPage,
		goToNextPage,
		openDetailSheet,
	} = useAppointmentsTable();

	if (rowCards.length === 0) {
		return (
			<Card className="py-6">
				<AppointmentsListEmpty />
			</Card>
		);
	}

	return (
		<div className="flex flex-col gap-4">
			{rowCards.map(({ appointment, view }) => (
				<Card key={appointment.appointmentId} className="gap-4 py-4">
					<CardHeader className="px-4">
						<div className="flex min-w-0 flex-col gap-2">
							<div className="flex flex-wrap items-center gap-2">
								<Badge variant="outline" className="font-mono text-xs">
									{appointment.appointmentNumber}
								</Badge>
								{view.bookingMeta.tone === "warning" ? (
									<WarningBadge>{view.bookingMeta.label}</WarningBadge>
								) : view.bookingMeta.tone === "info" ? (
									<InfoBadge>{view.bookingMeta.label}</InfoBadge>
								) : view.bookingMeta.tone === "success" ? (
									<SuccessBadge>{view.bookingMeta.label}</SuccessBadge>
								) : view.bookingMeta.tone === "negative" ? (
									<NegativeBadge>{view.bookingMeta.label}</NegativeBadge>
								) : (
									<GhostBadge>{view.bookingMeta.label}</GhostBadge>
								)}
								{appointment.linkedQueueNumber ? (
									<InfoBadge className="font-mono">
										{appointment.linkedQueueNumber}
									</InfoBadge>
								) : null}
							</div>

							<button
								type="button"
								onClick={() => openDetailSheet(appointment.appointmentId)}
								className="flex items-center gap-2 text-left focus-visible:outline-2 focus-visible:outline-ring"
							>
								<AppSpeciesIcon
									code={appointment.speciesGroup}
									className="size-4 shrink-0 text-primary"
								/>
								<CardTitle className="text-base font-semibold">
									{appointment.petName}
								</CardTitle>
							</button>

							<CardDescription className="text-sm leading-relaxed">
								{appointment.ownerName} ·{" "}
								<span className="font-mono tabular-nums">
									{view.formattedPhone}
								</span>
							</CardDescription>
						</div>

						<CardAction>
							<AppointmentListRowProvider appointment={appointment}>
								<AppointmentListRowActions />
							</AppointmentListRowProvider>
						</CardAction>
					</CardHeader>

					<CardContent className="flex flex-col gap-2 px-4">
						<Item variant="muted" className="gap-4 px-4 py-2">
							<ItemContent className="gap-2">
								<ItemTitle className="text-sm font-semibold tabular-nums">
									{view.dateLabel} · {view.timeRangeLabel}
								</ItemTitle>
								<ItemDescription className="flex flex-wrap items-center gap-2 text-sm leading-relaxed">
									<span
										className={cn(
											"size-2 shrink-0 rounded-full",
											view.typeMeta.badgeDotClass,
										)}
										aria-hidden="true"
									/>
									<span>{view.typeLabel}</span>
									<span>· {view.primaryServiceSummary}</span>
								</ItemDescription>
							</ItemContent>
						</Item>

						<Separator />

						<div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
							<span className="inline-flex items-center gap-2">
								<Stethoscope className="size-3.5" aria-hidden="true" />
								<span>{view.vetShortName}</span>
							</span>
							<div className="flex flex-wrap items-center gap-2">
								{view.confirmationMeta.tone === "warning" ? (
									<WarningBadge>{view.confirmationMeta.label}</WarningBadge>
								) : view.confirmationMeta.tone === "success" ? (
									<SuccessBadge>{view.confirmationMeta.label}</SuccessBadge>
								) : view.confirmationMeta.tone === "negative" ? (
									<NegativeBadge>{view.confirmationMeta.label}</NegativeBadge>
								) : (
									<GhostBadge>{view.confirmationMeta.label}</GhostBadge>
								)}
								{!appointment.ownerAppointmentConsent ? (
									<GhostBadge>
										<ShieldAlert aria-hidden="true" />
										<span>งดแจ้งเตือน PDPA</span>
									</GhostBadge>
								) : null}
							</div>
						</div>
					</CardContent>
				</Card>
			))}

			<div className="flex flex-col items-center gap-2 pt-2">
				<span className="text-sm text-muted-foreground tabular-nums">
					ทั้งหมด {totalItems} รายการ
				</span>
				<AppPagination
					currentPage={currentPage}
					totalPages={totalPages}
					canGoPrevious={canGoPrevious}
					canGoNext={canGoNext}
					onPageChange={goToPage}
					goToPreviousPage={goToPreviousPage}
					goToNextPage={goToNextPage}
				/>
			</div>
		</div>
	);
}
