import {
	ArrowRight,
	CalendarCheck,
	Check,
	Clock,
	Copy,
	ExternalLink,
	Phone,
	Stethoscope,
	UserX,
} from "lucide-react";
import { useQueueTodayAppointmentCard } from "#/client/features/appointments/hooks/queue/use-queue-today-appointment-card";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import { formatPhoneNumber } from "#/client/shared/helpers/formatters";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Card,
	CardContent,
	CardFooter,
	CardHeader,
	CardTitle,
} from "#/client/shared/shadcn/components/ui/card";

const BOOKING_BADGE_MAP = {
	info: InfoBadge,
	success: SuccessBadge,
	warning: WarningBadge,
	negative: NegativeBadge,
	ghost: GhostBadge,
} as const;

export function QueueTodayAppointmentCard() {
	const {
		appointment,
		timeRangeLabel,
		vetName,
		appointmentTypeLabel,
		bookingChannelLabel,
		bookingStatusLabel,
		bookingStatusTone,
		confirmationStatusLabel,
		totalDurationMinutes,
		canCheckIn,
		isCheckedIn,
		isOverdue,
		isBusy,
		isPhoneCopied,
		handleCopyPhone,
		handleOneClickCheckIn,
		handleOpenNoShow,
		handleViewLinkedQueue,
		handleSwitchToAppointmentMode,
	} = useQueueTodayAppointmentCard();

	const StatusBadge = BOOKING_BADGE_MAP[bookingStatusTone];

	return (
		<Card size="sm" className="gap-3 rounded-2xl py-4 shadow-sm">
			<CardHeader className="gap-2 px-4">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<div className="flex flex-wrap items-center gap-2">
						<span className="font-mono text-xs font-bold tabular-nums">
							{appointment.appointmentNumber}
						</span>
						<StatusBadge>{bookingStatusLabel}</StatusBadge>
						{isOverdue ? <WarningBadge>เลยเวลานัด</WarningBadge> : null}
					</div>
					<span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground tabular-nums">
						<Clock className="size-4 shrink-0" aria-hidden="true" />
						<span>{timeRangeLabel}</span>
					</span>
				</div>

				<CardTitle className="flex flex-wrap items-center gap-2 text-sm leading-snug">
					<AppSpeciesIcon
						code={appointment.speciesGroup}
						className="size-4 shrink-0 text-primary"
					/>
					<span className="font-semibold">{appointment.petName}</span>
					<span className="text-xs font-normal text-muted-foreground">
						({appointment.speciesName} · {appointment.breedName})
					</span>
				</CardTitle>
			</CardHeader>

			<CardContent className="flex flex-col gap-2 px-4">
				<p className="text-sm leading-relaxed text-foreground">
					{appointment.appointmentReason}
				</p>

				<div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
					<span className="inline-flex items-center gap-1">
						<Stethoscope className="size-4 shrink-0" aria-hidden="true" />
						<span>{vetName}</span>
					</span>
					<span>
						{appointmentTypeLabel} ({totalDurationMinutes} นาที)
					</span>
					<span>จองผ่าน {bookingChannelLabel}</span>
					<span>ยืนยัน: {confirmationStatusLabel}</span>
				</div>

				<div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
					<span>เจ้าของ: {appointment.ownerName}</span>
					<Button
						type="button"
						variant="ghost"
						size="xs"
						onClick={handleCopyPhone}
					>
						{isPhoneCopied ? (
							<Check className="size-3 text-success" aria-hidden="true" />
						) : (
							<Phone className="size-3" aria-hidden="true" />
						)}
						<span className="font-mono tabular-nums">
							{formatPhoneNumber(appointment.ownerPhone)}
						</span>
						<Copy className="size-3 text-muted-foreground" aria-hidden="true" />
					</Button>
				</div>

				{appointment.noShowNotes ? (
					<p className="text-xs leading-relaxed text-destructive">
						บันทึกไม่มาตามนัด: {appointment.noShowNotes}
					</p>
				) : null}
			</CardContent>

			<CardFooter className="flex flex-wrap items-center justify-between gap-2 px-4 pt-2">
				<Button
					type="button"
					variant="ghost"
					size="xs"
					onClick={handleSwitchToAppointmentMode}
				>
					<ExternalLink className="size-3" aria-hidden="true" />
					<span>ดูรายละเอียดนัดหมาย</span>
				</Button>

				<div className="flex flex-wrap items-center gap-2">
					{canCheckIn ? (
						<>
							<Button
								type="button"
								variant="ghost"
								size="xs"
								disabled={isBusy}
								onClick={handleOpenNoShow}
							>
								<UserX className="size-4" aria-hidden="true" />
								<span>ไม่มาตามนัด</span>
							</Button>
							<Button
								type="button"
								variant="default"
								size="sm"
								disabled={isBusy}
								onClick={() => void handleOneClickCheckIn()}
							>
								<CalendarCheck className="size-4" aria-hidden="true" />
								<span>{isBusy ? "กำลังออกบัตรคิว..." : "เช็คอินเข้าคิว"}</span>
							</Button>
						</>
					) : null}

					{isCheckedIn && appointment.linkedQueueNumber ? (
						<Button
							type="button"
							variant="outline"
							size="sm"
							onClick={handleViewLinkedQueue}
						>
							<span className="font-mono">{appointment.linkedQueueNumber}</span>
							<span>ดูรายละเอียดคิว</span>
							<ArrowRight className="size-4" aria-hidden="true" />
						</Button>
					) : null}
				</div>
			</CardFooter>
		</Card>
	);
}
