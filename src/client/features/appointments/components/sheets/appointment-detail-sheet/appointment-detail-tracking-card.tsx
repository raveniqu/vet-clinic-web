import {
	ArrowRight,
	CalendarPlus,
	Check,
	CheckCircle2,
	History,
	MessageCircle,
	Pencil,
	PhoneCall,
	Send,
	ShieldOff,
	Stethoscope,
	Syringe,
	UserX,
	XCircle,
} from "lucide-react";
import type {
	TrackingTimelineEntry,
	TrackingTimelineIconKind,
} from "#/client/features/appointments/hooks/appointment/use-appointment-detail-tracking";
import { useAppointmentDetailTracking } from "#/client/features/appointments/hooks/appointment/use-appointment-detail-tracking";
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
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";

function renderTimelineIcon(iconKind: TrackingTimelineIconKind) {
	switch (iconKind) {
		case "blocked":
			return (
				<span
					className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-warning/15 text-warning"
					aria-hidden="true"
				>
					<ShieldOff className="size-3" />
				</span>
			);
		case "phone":
			return (
				<span
					className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-info/15 text-info"
					aria-hidden="true"
				>
					<PhoneCall className="size-3" />
				</span>
			);
		case "line":
			return (
				<span
					className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"
					aria-hidden="true"
				>
					<MessageCircle className="size-3" />
				</span>
			);
		case "created":
			return (
				<span
					className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground"
					aria-hidden="true"
				>
					<CalendarPlus className="size-3" />
				</span>
			);
		case "confirmed":
			return (
				<span
					className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-info/15 text-info"
					aria-hidden="true"
				>
					<CheckCircle2 className="size-3" />
				</span>
			);
		case "in-service":
			return (
				<span
					className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-info/15 text-info"
					aria-hidden="true"
				>
					<Stethoscope className="size-3" />
				</span>
			);
		case "completed":
			return (
				<span
					className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-success/15 text-success"
					aria-hidden="true"
				>
					<Check className="size-3" />
				</span>
			);
		case "cancelled":
			return (
				<span
					className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-destructive/15 text-destructive"
					aria-hidden="true"
				>
					<XCircle className="size-3" />
				</span>
			);
		case "no-show":
			return (
				<span
					className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-destructive/15 text-destructive"
					aria-hidden="true"
				>
					<UserX className="size-3" />
				</span>
			);
		case "updated":
			return (
				<span
					className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground"
					aria-hidden="true"
				>
					<Pencil className="size-3" />
				</span>
			);
	}
}

function renderDeliveryBadge(entry: TrackingTimelineEntry) {
	if (!entry.deliveryTone || !entry.deliveryLabel) return null;
	if (entry.deliveryTone === "success") {
		return <SuccessBadge>{entry.deliveryLabel}</SuccessBadge>;
	}
	if (entry.deliveryTone === "info") {
		return <InfoBadge>{entry.deliveryLabel}</InfoBadge>;
	}
	if (entry.deliveryTone === "warning") {
		return <WarningBadge>{entry.deliveryLabel}</WarningBadge>;
	}
	if (entry.deliveryTone === "negative") {
		return <NegativeBadge>{entry.deliveryLabel}</NegativeBadge>;
	}
	return <GhostBadge>{entry.deliveryLabel}</GhostBadge>;
}

function renderTimelineRow(entry: TrackingTimelineEntry) {
	const detailParts =
		entry.kind === "REMINDER"
			? [entry.channelLabel, entry.description, entry.actorLabel].filter(
					Boolean,
				)
			: [];

	return (
		<li key={entry.key} className="flex items-start gap-3">
			{renderTimelineIcon(entry.iconKind)}

			<div className="flex min-w-0 flex-1 flex-col gap-1">
				<div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
					<div className="flex min-w-0 flex-wrap items-center gap-2">
						<span className="text-sm font-medium text-foreground">
							{entry.title}
						</span>
						{entry.kind === "SYSTEM" && entry.description ? (
							<span className="text-xs leading-relaxed text-muted-foreground">
								· {entry.description}
							</span>
						) : null}
						{entry.kind !== "SYSTEM" ? renderDeliveryBadge(entry) : null}
					</div>

					<span className="shrink-0 text-xs text-muted-foreground tabular-nums">
						{entry.timestampLabel}
						{entry.kind !== "REMINDER" && entry.actorLabel
							? ` · ${entry.actorLabel}`
							: ""}
					</span>
				</div>

				{entry.kind === "BLOCKED" && entry.description ? (
					<p className="text-xs leading-relaxed text-muted-foreground">
						{entry.description}
					</p>
				) : null}

				{detailParts.length > 0 ? (
					<p className="text-xs leading-relaxed text-muted-foreground">
						{detailParts.join(" · ")}
					</p>
				) : null}

				{entry.lastError ? (
					<span className="text-xs leading-relaxed text-destructive">
						{entry.lastError}
					</span>
				) : null}
			</div>
		</li>
	);
}

export function AppointmentDetailTrackingCard() {
	const {
		hasAppointment,
		linksView,
		hasAnyLink,
		scheduledReminders,
		timeline,
		canSendReminder,
		handleOpenReminderDialog,
		openRescheduledFrom,
		openRescheduledTo,
	} = useAppointmentDetailTracking();

	if (!hasAppointment || !linksView) return null;

	return (
		<AppCard>
			<AppCardHeader>
				<AppCardTitle>
					<History className="size-4 text-primary" aria-hidden="true" />
					<span>ประวัติการติดตาม</span>
				</AppCardTitle>

				{canSendReminder ? (
					<AppCardAction>
						<Button
							type="button"
							variant="ghost"
							size="xs"
							onClick={handleOpenReminderDialog}
							className={BUTTON_TRANSLUCENT_HOVER}
						>
							<Send aria-hidden="true" />
							<span>ติดต่อ / ส่งแจ้งเตือน</span>
						</Button>
					</AppCardAction>
				) : null}
			</AppCardHeader>

			<AppCardContent className="gap-4">
				{hasAnyLink ? (
					<>
						<div className="flex flex-col gap-2">
							<span className="text-xs font-medium text-muted-foreground">
								ข้อมูลความเชื่อมโยง
							</span>

							{linksView.rescheduledFromId ? (
								<div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted/40 px-3 py-2 text-xs">
									<span className="flex items-center gap-2">
										<ArrowRight
											className="size-3 shrink-0 text-muted-foreground"
											aria-hidden="true"
										/>
										<span>เลื่อนมาจากใบนัดเดิม:</span>
										<span className="font-medium text-foreground tabular-nums">
											{linksView.rescheduledFromNumber}
										</span>
									</span>
									<Button
										type="button"
										variant="ghost"
										size="xs"
										onClick={openRescheduledFrom}
									>
										เปิดดูใบเดิม
									</Button>
								</div>
							) : null}

							{linksView.rescheduledToId ? (
								<div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted/40 px-3 py-2 text-xs">
									<span className="flex items-center gap-2">
										<ArrowRight
											className="size-3 shrink-0 text-primary"
											aria-hidden="true"
										/>
										<span>ถูกเลื่อนไปใบนัดใหม่:</span>
										<span className="font-medium text-foreground tabular-nums">
											{linksView.rescheduledToNumber}
										</span>
									</span>
									<Button
										type="button"
										variant="ghost"
										size="xs"
										onClick={openRescheduledTo}
									>
										เปิดดูใบใหม่
									</Button>
								</div>
							) : null}

							{linksView.followUp ? (
								<div className="flex flex-col gap-1 rounded-xl bg-muted/40 px-3 py-2 text-xs">
									<span className="font-medium text-foreground">
										รายการนัดติดตามอาการ ({linksView.followUp.encounterNumber})
									</span>
									<span className="leading-relaxed text-muted-foreground">
										กำหนดแนะนำ {linksView.followUp.recommendedDateLabel} ·{" "}
										{linksView.followUp.reason}
									</span>
								</div>
							) : null}

							{linksView.vaccinePlan ? (
								<div className="flex flex-col gap-1 rounded-xl bg-muted/40 px-3 py-2 text-xs">
									<span className="flex items-center gap-1 font-medium text-foreground">
										<Syringe
											className="size-3 text-primary"
											aria-hidden="true"
										/>
										<span>แผนวัคซีน: {linksView.vaccinePlan.itemName}</span>
										{linksView.vaccinePlan.doseSequence ? (
											<span>({linksView.vaccinePlan.doseSequence})</span>
										) : null}
									</span>
									<span className="text-muted-foreground">
										กำหนดตามรอบ: {linksView.vaccinePlan.plannedDueDateLabel}
									</span>
								</div>
							) : null}
						</div>

						<Separator />
					</>
				) : null}

				{scheduledReminders.length > 0 ? (
					<>
						<div className="flex flex-col gap-3">
							<span className="text-xs font-medium text-muted-foreground">
								กำหนดส่งล่วงหน้า ({scheduledReminders.length})
							</span>
							<ul className="flex flex-col gap-3">
								{scheduledReminders.map((entry) => renderTimelineRow(entry))}
							</ul>
						</div>

						<Separator />
					</>
				) : null}

				<div className="flex flex-col gap-3">
					<span className="text-xs font-medium text-muted-foreground">
						ไทม์ไลน์ ({timeline.length})
					</span>

					{timeline.length === 0 ? (
						<p className="text-sm leading-relaxed text-muted-foreground">
							ยังไม่มีประวัติการติดตามสำหรับนัดหมายนี้
						</p>
					) : (
						<ul className="flex flex-col gap-3">
							{timeline.map((entry) => renderTimelineRow(entry))}
						</ul>
					)}
				</div>
			</AppCardContent>
		</AppCard>
	);
}
