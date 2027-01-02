import { cn } from "cn";
import {
	AlertTriangle,
	Ban,
	CalendarClock,
	CalendarX2,
	Check,
	Copy,
	ExternalLink,
	PhoneCall,
} from "lucide-react";
import { useAppointmentImpactedCard } from "#/client/features/appointments/hooks/appointment/use-appointment-impacted-card";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER,
	BUTTON_TRANSLUCENT_HOVER,
} from "#/client/shared/components/app-link";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemMedia,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";

export function AppointmentImpactedCard() {
	const {
		item,
		isPhoneCopied,
		handleCopyPhone,
		handleOpenOverview,
		handleReschedule,
		handleCancel,
	} = useAppointmentImpactedCard();

	const isClosureImpact = item.raw.impactKind === "CLINIC_CLOSURE";
	const ImpactIcon = isClosureImpact ? CalendarX2 : AlertTriangle;

	return (
		<Item variant="outline" className="flex-col items-stretch gap-3 p-4">
			<div className="flex items-start justify-between gap-3">
				<div className="flex min-w-0 flex-1 items-start gap-3">
					<ItemMedia
						variant="icon"
						className={cn(
							"size-10 rounded-xl",
							isClosureImpact
								? "bg-destructive/10 text-destructive"
								: "bg-warning/15 text-yellow-700 dark:text-yellow-400",
						)}
					>
						<ImpactIcon aria-hidden="true" />
					</ItemMedia>

					<ItemContent className="min-w-0 gap-2">
						<ItemTitle className="line-clamp-none flex-wrap items-center gap-2 text-sm font-semibold sm:text-base">
							<span className="tabular-nums">{item.timeRangeLabel}</span>
							<Badge
								variant="outline"
								className="font-mono text-xs tabular-nums"
							>
								{item.appointmentNumber}
							</Badge>

							{isClosureImpact ? (
								<NegativeBadge>{item.causeLabel}</NegativeBadge>
							) : (
								<WarningBadge>{item.causeLabel}</WarningBadge>
							)}

							{!item.hasPdpaConsent ? (
								<WarningBadge>
									<PhoneCall aria-hidden="true" />
									<span>ต้องโทรแจ้งเอง</span>
								</WarningBadge>
							) : null}

							{item.bookingStatusMeta.tone === "success" ? (
								<SuccessBadge>{item.bookingStatusMeta.label}</SuccessBadge>
							) : item.bookingStatusMeta.tone === "info" ? (
								<InfoBadge>{item.bookingStatusMeta.label}</InfoBadge>
							) : item.bookingStatusMeta.tone === "warning" ? (
								<WarningBadge>{item.bookingStatusMeta.label}</WarningBadge>
							) : item.bookingStatusMeta.tone === "negative" ? (
								<NegativeBadge>{item.bookingStatusMeta.label}</NegativeBadge>
							) : (
								<GhostBadge>{item.bookingStatusMeta.label}</GhostBadge>
							)}
						</ItemTitle>

						<div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-foreground">
							<span className="inline-flex flex-wrap items-center gap-2 font-medium">
								<AppSpeciesIcon
									code={item.speciesGroup}
									className="size-4 shrink-0 text-primary"
								/>
								<span>{item.petName}</span>
								<span className="text-xs font-normal text-muted-foreground">
									({item.speciesBreedLabel})
								</span>
							</span>

							<span className="text-xs text-muted-foreground">
								เจ้าของ: {item.ownerName}
							</span>

							<span className="inline-flex items-center gap-1 text-xs font-medium tabular-nums">
								<PhoneCall
									className="size-3 shrink-0 text-muted-foreground"
									aria-hidden="true"
								/>
								<span>{item.formattedPhone}</span>
								<Button
									type="button"
									variant="ghost"
									size="icon-xs"
									onClick={handleCopyPhone}
									aria-label={
										isPhoneCopied
											? "คัดลอกเบอร์โทรแล้ว"
											: `คัดลอกเบอร์โทรของ ${item.ownerName}`
									}
								>
									{isPhoneCopied ? (
										<Check className="text-primary" aria-hidden="true" />
									) : (
										<Copy aria-hidden="true" />
									)}
								</Button>
							</span>
						</div>

						<div className="flex flex-col gap-1 rounded-xl bg-muted/60 p-3 text-xs leading-relaxed">
							<div className="flex flex-wrap items-center gap-2">
								<span className="font-semibold text-foreground">
									{item.raw.conflictTitle}
								</span>
								<span className="text-muted-foreground" aria-hidden="true">
									·
								</span>
								<span className="text-muted-foreground">
									{item.appointmentTypeLabel} — {item.appointmentReason}
								</span>
							</div>
							<span className="text-muted-foreground">
								{item.raw.conflictReason}
							</span>
						</div>
					</ItemContent>
				</div>

				<ItemActions className="shrink-0">
					<Button
						type="button"
						variant="ghost"
						size="xs"
						className={BUTTON_TRANSLUCENT_HOVER}
						onClick={handleOpenOverview}
					>
						<ExternalLink aria-hidden="true" />
						<span className="hidden sm:inline">รายละเอียด</span>
					</Button>
				</ItemActions>
			</div>

			<div className="flex flex-wrap items-center justify-end gap-2">
				<Button
					type="button"
					variant="outline"
					size="sm"
					onClick={handleReschedule}
					className={BUTTON_TRANSLUCENT_HOVER}
				>
					<CalendarClock className="size-4" aria-hidden="true" />
					<span>เลื่อนนัด</span>
				</Button>

				<Button
					type="button"
					variant="destructive"
					size="sm"
					onClick={handleCancel}
					className={BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER}
				>
					<Ban className="size-4" aria-hidden="true" />
					<span>ยกเลิกนัด</span>
				</Button>
			</div>
		</Item>
	);
}
