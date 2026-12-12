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
import {
	AppCard,
	AppCardContent,
	AppCardFooter,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import { formatPhoneNumber } from "#/client/shared/helpers/formatters";
import { Button } from "#/client/shared/shadcn/components/ui/button";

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
		<AppCard size="sm" className="border-0 ring ring-border/50">
			<AppCardHeader>
				<div className="flex flex-wrap items-center justify-between gap-2">
					<div className="flex flex-wrap items-center gap-2">
						<span className="text-xs">{appointment.appointmentNumber}</span>
						<StatusBadge>{bookingStatusLabel}</StatusBadge>
						{isOverdue ? <WarningBadge>เลยเวลานัด</WarningBadge> : null}
					</div>
					<span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground tabular-nums">
						<Clock className="size-4 shrink-0" aria-hidden="true" />
						<span>{timeRangeLabel}</span>
					</span>
				</div>

				<AppCardTitle className="flex flex-wrap items-center gap-2 text-sm leading-snug">
					<AppSpeciesIcon
						code={appointment.speciesGroup}
						className="size-4 shrink-0 text-primary"
					/>
					<span className="text-base font-semibold">{appointment.petName}</span>
					<span className="font-normal text-muted-foreground">
						({appointment.speciesName} · {appointment.breedName})
					</span>
				</AppCardTitle>
			</AppCardHeader>

			<AppCardContent>
				<p className="text-base leading-relaxed text-foreground">
					{appointment.appointmentReason}
				</p>

				<div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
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

				<div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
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
			</AppCardContent>

			<AppCardFooter>
				<Button
					type="button"
					variant="ghost"
					className={BUTTON_TRANSLUCENT_HOVER}
					size="sm"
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
								size="sm"
								className={BUTTON_TRANSLUCENT_HOVER}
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
						<Button type="button" size="sm" onClick={handleViewLinkedQueue}>
							<span className="font-mono">{appointment.linkedQueueNumber}</span>
							<span>ดูรายละเอียดคิว</span>
							<ArrowRight className="size-4" aria-hidden="true" />
						</Button>
					) : null}
				</div>
			</AppCardFooter>
		</AppCard>
	);
}
