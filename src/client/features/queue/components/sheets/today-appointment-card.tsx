import {
	CheckCircle2,
	Clock,
	Phone,
	Stethoscope,
	UserCheck,
	UserX,
} from "lucide-react";
import { useTodayAppointmentCard } from "#/client/features/queue/hooks/use-today-appointment-card";
import type {
	BookingStatus,
	ConfirmationStatus,
} from "#/client/features/queue/models/queue.model";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "#/client/shared/shadcn/components/ui/card";

function renderBookingBadge(status: BookingStatus, label: string) {
	switch (status) {
		case "PENDING_CONFIRMATION":
			return <WarningBadge>{label}</WarningBadge>;
		case "CONFIRMED":
		case "CHECKED_IN":
		case "IN_SERVICE":
			return <InfoBadge>{label}</InfoBadge>;
		case "COMPLETED":
			return <SuccessBadge>{label}</SuccessBadge>;
		case "CANCELLED":
		case "NO_SHOW":
			return <NegativeBadge>{label}</NegativeBadge>;
		case "RESCHEDULED":
			return <GhostBadge>{label}</GhostBadge>;
	}
}

function renderConfirmationBadge(status: ConfirmationStatus, label: string) {
	switch (status) {
		case "CONFIRMED":
			return <SuccessBadge>{label}</SuccessBadge>;
		case "PENDING":
			return <WarningBadge>{label}</WarningBadge>;
		case "DECLINED":
			return <NegativeBadge>{label}</NegativeBadge>;
		case "NO_RESPONSE":
			return <GhostBadge>{label}</GhostBadge>;
	}
}

export function TodayAppointmentCard() {
	const {
		appointmentNumber,
		timeRangeLabel,
		petName,
		speciesName,
		speciesGroup,
		breedName,
		ownerName,
		formattedPhone,
		appointmentTypeLabel,
		bookingChannelLabel,
		bookingStatus,
		bookingStatusLabel,
		confirmationStatus,
		confirmationStatusLabel,
		vetDisplayName,
		appointmentReason,
		internalNotes,
		noShowNotes,
		canCheckIn,
		linkedQueueNumber,
		handleCheckIn,
		handleMarkNoShow,
		handleInspectLinkedQueue,
	} = useTodayAppointmentCard();

	return (
		<Card size="sm" className="gap-3 py-3">
			<CardHeader className="gap-1.5 px-4">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold tabular-nums">
						<Clock
							className="size-3.5 text-muted-foreground"
							aria-hidden="true"
						/>
						<time>{timeRangeLabel}</time>
					</span>
					<span className="font-mono text-xs text-muted-foreground">
						{appointmentNumber}
					</span>
				</div>

				<div className="flex flex-wrap items-center gap-1.5">
					{renderBookingBadge(bookingStatus, bookingStatusLabel)}
					{renderConfirmationBadge(confirmationStatus, confirmationStatusLabel)}
				</div>

				<CardTitle className="flex items-center gap-1.5 text-sm">
					<AppSpeciesIcon
						code={speciesGroup}
						className="size-4 shrink-0 text-primary"
					/>
					<span>{petName}</span>
					<span className="text-xs font-normal text-muted-foreground">
						({speciesName} · {breedName})
					</span>
				</CardTitle>

				<CardDescription className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
					<span>{ownerName}</span>
					<span className="inline-flex items-center gap-1 font-mono tabular-nums">
						<Phone className="size-3" aria-hidden="true" />
						<span>{formattedPhone}</span>
					</span>
				</CardDescription>
			</CardHeader>

			<CardContent className="flex flex-col gap-2 px-4 text-xs">
				<div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-muted-foreground">
					<span>ประเภท: {appointmentTypeLabel}</span>
					<span>ช่องทาง: {bookingChannelLabel}</span>
				</div>
				<p className="leading-relaxed text-foreground">{appointmentReason}</p>
				<div className="flex items-center gap-1.5 text-muted-foreground">
					<Stethoscope className="size-3.5 shrink-0" aria-hidden="true" />
					<span>{vetDisplayName}</span>
				</div>
				{internalNotes ? (
					<p className="text-muted-foreground">หมายเหตุ: {internalNotes}</p>
				) : null}
				{noShowNotes ? (
					<p className="text-destructive">บันทึกไม่มาตามนัด: {noShowNotes}</p>
				) : null}
			</CardContent>

			{canCheckIn || linkedQueueNumber ? (
				<CardFooter className="flex flex-wrap items-center gap-2 px-4 pt-1">
					{canCheckIn ? (
						<>
							<Button
								type="button"
								size="sm"
								className="flex-1"
								onClick={handleCheckIn}
							>
								<UserCheck data-icon="inline-start" aria-hidden="true" />
								<span>เช็คอินเข้าคิว</span>
							</Button>
							<Button
								type="button"
								size="sm"
								variant="outline"
								onClick={handleMarkNoShow}
							>
								<UserX data-icon="inline-start" aria-hidden="true" />
								<span>ไม่มาตามนัด</span>
							</Button>
						</>
					) : linkedQueueNumber ? (
						<Button
							type="button"
							size="sm"
							variant="outline"
							className="flex-1"
							onClick={handleInspectLinkedQueue}
						>
							<CheckCircle2 data-icon="inline-start" aria-hidden="true" />
							<span>ดูรายละเอียดคิว {linkedQueueNumber}</span>
						</Button>
					) : null}
				</CardFooter>
			) : null}
		</Card>
	);
}
