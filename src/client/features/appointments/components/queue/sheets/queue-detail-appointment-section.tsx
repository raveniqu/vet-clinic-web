import { CalendarCheck, Clock, ExternalLink } from "lucide-react";
import { useQueueDetailAppointment } from "#/client/features/appointments/hooks/queue/use-queue-detail-appointment";
import {
	GhostBadge,
	InfoBadge,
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

const VARIANCE_BADGE_MAP = {
	info: InfoBadge,
	success: SuccessBadge,
	warning: WarningBadge,
} as const;

export function QueueDetailAppointmentSection() {
	const {
		hasAppointment,
		appointment,
		appointmentTypeLabel,
		bookingChannelLabel,
		timeRangeLabel,
		totalMinutes,
		arrivalVariance,
		handleOpenAppointmentSchedule,
	} = useQueueDetailAppointment();

	if (!hasAppointment || !appointment || !arrivalVariance) {
		return null;
	}

	const VarianceBadge = VARIANCE_BADGE_MAP[arrivalVariance.tone];

	return (
		<AppCard>
			<AppCardHeader>
				<div className="flex flex-wrap items-center gap-2">
					<GhostBadge className="font-mono">
						{appointment.appointmentNumber}
					</GhostBadge>
					<VarianceBadge>{arrivalVariance.label}</VarianceBadge>
				</div>
				<AppCardTitle>
					<CalendarCheck
						className="size-4 shrink-0 stroke-primary"
						aria-hidden="true"
					/>
					<span>ข้อมูลนัดหมายที่เชื่อมโยง</span>
				</AppCardTitle>
				<AppCardDescription>
					{appointmentTypeLabel} · จองผ่าน {bookingChannelLabel}
				</AppCardDescription>
				<AppCardAction>
					<Button
						type="button"
						variant="ghost"
						size="xs"
						className={BUTTON_TRANSLUCENT_HOVER}
						onClick={handleOpenAppointmentSchedule}
					>
						<ExternalLink className="size-4" aria-hidden="true" />
						<span>ดูรายละเอียดนัดหมาย</span>
					</Button>
				</AppCardAction>
			</AppCardHeader>

			<AppCardContent className="gap-4">
				<div className="flex flex-wrap items-center gap-2 text-sm text-foreground">
					<Clock
						className="size-4 shrink-0 text-muted-foreground"
						aria-hidden="true"
					/>
					<span className="font-medium tabular-nums">
						เวลานัด {timeRangeLabel}
					</span>
					{totalMinutes > 0 ? (
						<span className="text-xs text-muted-foreground tabular-nums">
							(ประมาณ {totalMinutes} นาที)
						</span>
					) : null}
				</div>

				{appointment.services.length > 0 ? (
					<div className="flex flex-col gap-2">
						<span className="text-xs font-medium text-muted-foreground">
							บริการที่นัดหมายไว้
						</span>
						<div className="flex flex-col gap-2">
							{appointment.services.map((service) => (
								<Item
									key={service.serviceCatalogId}
									variant="muted"
									size="xs"
									className="gap-2 px-3 py-2"
								>
									<ItemContent className="gap-1">
										<div className="flex w-full items-center justify-between gap-2">
											<span className="text-sm font-medium text-foreground">
												{service.serviceNameSnapshot}
											</span>
											<span className="shrink-0 text-xs text-muted-foreground tabular-nums">
												{service.durationMinutes} นาที
											</span>
										</div>
										{service.notes ? (
											<p className="text-xs leading-relaxed whitespace-pre-line text-muted-foreground">
												{service.notes}
											</p>
										) : null}
									</ItemContent>
								</Item>
							))}
						</div>
					</div>
				) : null}

				{appointment.internalNotes ? (
					<div className="flex flex-col gap-1">
						<span className="text-xs font-medium text-muted-foreground">
							บันทึกภายในของนัดหมาย
						</span>
						<p className="text-sm leading-relaxed text-foreground">
							{appointment.internalNotes}
						</p>
					</div>
				) : null}
			</AppCardContent>
		</AppCard>
	);
}
