import { cn } from "cn";
import type { LucideIcon } from "lucide-react";
import {
	AlertTriangle,
	CalendarPlus,
	Clock,
	ClockAlert,
	Coffee,
	ExternalLink,
	Stethoscope,
	Trash2,
} from "lucide-react";
import { useAppointmentScheduleExceptionCard } from "#/client/features/appointments/hooks/appointment/use-appointment-schedule-exception-card";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	BUTTON_TRANSLUCENT_HOVER,
	BUTTON_TRANSLUCENT_IDLE,
} from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import type { ScheduleExceptionTypeDto } from "#/shared/schemas/appointments/appointment-enums.schema";

const EXCEPTION_TYPE_ICONS: Record<ScheduleExceptionTypeDto, LucideIcon> = {
	SURGERY_BLOCK: Stethoscope,
	EMERGENCY_BUFFER: AlertTriangle,
	BREAK: Coffee,
	NO_BOOKING_SLOT: ClockAlert,
	EXTRA_OPEN_SLOT: CalendarPlus,
};

export function AppointmentScheduleExceptionCard() {
	const {
		item,
		isCancellingException,
		handleRequestCancel,
		handleJumpToDate,
		handleOpenImpactedAppointment,
	} = useAppointmentScheduleExceptionCard();

	const TypeIcon = EXCEPTION_TYPE_ICONS[item.raw.exceptionType];

	return (
		<Item
			variant="outline"
			className={cn(
				"items-start justify-between gap-4 p-4 transition-colors",
				item.isHighlighted && "bg-primary/5",
			)}
		>
			<div className="flex min-w-0 flex-1 items-start gap-3">
				<ItemMedia
					variant="icon"
					className={cn(
						"size-10 rounded-xl",
						item.badgeTone === "info"
							? "bg-info/10 text-blue-600 dark:text-blue-400"
							: item.badgeTone === "warning"
								? "bg-warning/10 text-yellow-600 dark:text-yellow-400"
								: "bg-muted text-muted-foreground",
					)}
				>
					<TypeIcon aria-hidden="true" />
				</ItemMedia>

				<ItemContent className="min-w-0 gap-2">
					<ItemTitle className="flex-wrap items-center gap-2 p-px text-sm font-semibold sm:text-base">
						<span className="inline-flex flex-wrap items-center gap-2 tabular-nums">
							<time dateTime={item.raw.exceptionDate}>{item.dateLabel}</time>
							<span className="text-muted-foreground" aria-hidden="true">
								·
							</span>
							<span>{item.timeRangeLabel}</span>
							<span className="text-xs font-normal text-muted-foreground">
								({item.durationLabel})
							</span>
						</span>

						{item.isToday ? <GhostBadge>วันนี้</GhostBadge> : null}

						{item.badgeTone === "info" ? (
							<InfoBadge>{item.typeLabel}</InfoBadge>
						) : item.badgeTone === "warning" ? (
							<WarningBadge>{item.typeLabel}</WarningBadge>
						) : (
							<GhostBadge>{item.typeLabel}</GhostBadge>
						)}

						{item.isHighlighted ? <InfoBadge>รายการที่เลือก</InfoBadge> : null}

						{item.impactedAppointments.length > 0 ? (
							<NegativeBadge className="tabular-nums">
								<AlertTriangle aria-hidden="true" />
								<span>ทับซ้อน {item.impactedAppointments.length} นัด</span>
							</NegativeBadge>
						) : null}
					</ItemTitle>

					{item.raw.reason ? (
						<ItemDescription className="line-clamp-none text-sm leading-relaxed text-foreground">
							{item.raw.reason}
						</ItemDescription>
					) : null}

					<div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
						<span className="inline-flex items-center gap-1 font-medium text-foreground">
							<Stethoscope
								className="size-4 shrink-0 text-primary"
								aria-hidden="true"
							/>
							<span>{item.vetFullName}</span>
						</span>
						<span className="inline-flex items-center gap-1 tabular-nums">
							<Clock className="size-3 shrink-0" aria-hidden="true" />
							<span>
								บันทึกเมื่อ {item.createdAtLabel}
								{item.updatedAtLabel ? ` · อัปเดต ${item.updatedAtLabel}` : ""}
							</span>
						</span>
					</div>

					{item.impactedAppointments.length > 0 ? (
						<div className="flex flex-wrap items-center gap-2 pt-1">
							{item.impactedAppointments.map((apt) => (
								<Button
									key={apt.appointmentId}
									type="button"
									variant="ghost"
									size="xs"
									className={BUTTON_TRANSLUCENT_IDLE}
									onClick={() =>
										handleOpenImpactedAppointment(apt.appointmentId)
									}
								>
									<ExternalLink aria-hidden="true" />
									<span className="tabular-nums">
										จัดการ {apt.appointmentNumber} ({apt.petName})
									</span>
								</Button>
							))}
						</div>
					) : null}
				</ItemContent>
			</div>

			<ItemActions className="w-full shrink-0 justify-end gap-1 sm:w-auto sm:self-start">
				<Button
					type="button"
					variant="ghost"
					size="sm"
					className={BUTTON_TRANSLUCENT_HOVER}
					onClick={handleJumpToDate}
					aria-label={`เปิดดูปฏิทินวันที่ ${item.dateLabel}`}
				>
					<ExternalLink aria-hidden="true" />
					<span>ดูบนตาราง</span>
				</Button>
				<Button
					type="button"
					variant="ghost"
					size="icon-sm"
					disabled={isCancellingException}
					aria-label={`ยกเลิก ${item.typeLabel} ของ ${item.vetShortName}`}
					onClick={handleRequestCancel}
				>
					<Trash2 className="text-destructive" aria-hidden="true" />
				</Button>
			</ItemActions>
		</Item>
	);
}
