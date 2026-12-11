import { cn } from "cn";
import type { LucideIcon } from "lucide-react";
import {
	Activity,
	CalendarCheck,
	ClipboardList,
	GripVertical,
	HeartPulse,
	Microscope,
	Scissors,
	Sparkles,
	Stethoscope,
	Syringe,
} from "lucide-react";
import { useCalendarEventCard } from "#/client/features/appointments-old/hooks/use-calendar-event-card";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import type { AppointmentTypeDto } from "#/shared/schemas/appointments-old.schema";

const APPOINTMENT_TYPE_ICONS: Record<AppointmentTypeDto, LucideIcon> = {
	CONSULTATION: Stethoscope,
	HEALTH_CHECK: HeartPulse,
	VACCINATION: Syringe,
	FOLLOW_UP: CalendarCheck,
	MEDICAL_TREATMENT: Activity,
	SURGERY: Scissors,
	DENTAL: Sparkles,
	DIAGNOSTIC: Microscope,
	OTHER: ClipboardList,
};

export function CalendarEventBlock() {
	const {
		appointment,
		layoutMode,
		typeMeta,
		appointmentTypeLabel,
		bookingMeta,
		vetShortName,
		showVetName,
		timeRangeLabel,
		canDrag,
		isBeingDragged,
		isSub30Min,
		isCompactHeight,
		isNarrowOverlap,
		geometryStyle,
		handlePointerDown,
		handleClick,
	} = useCalendarEventCard();

	const TypeIcon = APPOINTMENT_TYPE_ICONS[appointment.appointmentType];

	if (layoutMode === "month") {
		return (
			<button
				type="button"
				onClick={handleClick}
				className={cn(
					"flex w-full items-center gap-2 rounded-lg px-2 py-1 text-left text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
					typeMeta.surfaceClass,
				)}
			>
				<span
					className={cn("size-2 shrink-0 rounded-full", typeMeta.badgeDotClass)}
					aria-hidden="true"
				/>
				<span className="truncate font-medium text-foreground">
					{appointment.petName}
				</span>
			</button>
		);
	}

	if (layoutMode === "agenda") {
		return (
			<button
				type="button"
				onClick={handleClick}
				className={cn(
					"flex w-full items-stretch gap-2 rounded-xl p-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
					typeMeta.surfaceClass,
				)}
			>
				<span
					className={cn("w-1 shrink-0 rounded-full", typeMeta.accentClass)}
					aria-hidden="true"
				/>
				<div className="flex min-w-0 flex-1 flex-col gap-2">
					<div className="flex flex-wrap items-center justify-between gap-2">
						<span className="text-sm font-semibold text-foreground tabular-nums">
							{timeRangeLabel}
						</span>
						{bookingMeta.tone === "warning" ? (
							<WarningBadge>{bookingMeta.label}</WarningBadge>
						) : bookingMeta.tone === "info" ? (
							<InfoBadge>{bookingMeta.label}</InfoBadge>
						) : bookingMeta.tone === "success" ? (
							<SuccessBadge>{bookingMeta.label}</SuccessBadge>
						) : bookingMeta.tone === "negative" ? (
							<NegativeBadge>{bookingMeta.label}</NegativeBadge>
						) : (
							<GhostBadge>{bookingMeta.label}</GhostBadge>
						)}
					</div>

					<div className="flex items-center gap-2 text-sm">
						<AppSpeciesIcon
							code={appointment.speciesGroup}
							className="size-4 shrink-0 text-primary"
						/>
						<span className="truncate font-semibold text-foreground">
							{appointment.petName}
						</span>
						<span className="truncate text-muted-foreground">
							· {appointment.ownerName}
						</span>
					</div>

					<div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
						<span className="inline-flex items-center gap-2 truncate">
							<TypeIcon className="size-3 shrink-0" aria-hidden="true" />
							<span className="truncate">{appointmentTypeLabel}</span>
						</span>
						<span className="shrink-0">{vetShortName}</span>
					</div>
				</div>
			</button>
		);
	}

	const statusBadgeNode =
		bookingMeta.tone === "warning" ? (
			<WarningBadge className="max-w-full truncate">
				{bookingMeta.label}
			</WarningBadge>
		) : bookingMeta.tone === "info" ? (
			<InfoBadge className="max-w-full truncate">{bookingMeta.label}</InfoBadge>
		) : bookingMeta.tone === "success" ? (
			<SuccessBadge className="max-w-full truncate">
				{bookingMeta.label}
			</SuccessBadge>
		) : bookingMeta.tone === "negative" ? (
			<NegativeBadge className="max-w-full truncate">
				{bookingMeta.label}
			</NegativeBadge>
		) : (
			<GhostBadge className="max-w-full truncate">
				{bookingMeta.label}
			</GhostBadge>
		);

	return (
		<button
			type="button"
			style={geometryStyle}
			onPointerDown={handlePointerDown}
			onClick={handleClick}
			aria-label={`${appointment.petName} เวลา ${timeRangeLabel} ${appointmentTypeLabel} ${vetShortName} สถานะ ${bookingMeta.label}`}
			className={cn(
				"group/event absolute z-10 flex items-stretch gap-2 overflow-hidden rounded-xl text-left shadow-xs transition-[opacity,transform] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
				isCompactHeight ? "px-2 py-1" : "p-2",
				typeMeta.surfaceClass,
				canDrag ? "cursor-grab active:cursor-grabbing" : "cursor-pointer",
				isBeingDragged && "opacity-40",
			)}
		>
			<span
				className={cn("w-1 shrink-0 rounded-full", typeMeta.accentClass)}
				aria-hidden="true"
			/>

			{isSub30Min ? (
				<div className="flex min-w-0 flex-1 items-center justify-between gap-2">
					<div className="flex min-w-0 flex-1 items-center gap-1">
						<AppSpeciesIcon
							code={appointment.speciesGroup}
							className="size-3 shrink-0 text-primary"
						/>
						<span className="truncate text-xs font-semibold text-foreground">
							{appointment.petName}
						</span>
					</div>
					<span className="shrink-0 text-xs text-muted-foreground tabular-nums">
						{timeRangeLabel}
					</span>
				</div>
			) : isCompactHeight ? (
				<div className="flex min-w-0 flex-1 flex-col justify-center gap-1">
					<div className="flex min-w-0 items-center justify-between gap-1">
						<div className="flex min-w-0 flex-1 items-center gap-1">
							<AppSpeciesIcon
								code={appointment.speciesGroup}
								className="size-3 shrink-0 text-primary"
							/>
							<span
								className={cn(
									"truncate font-semibold text-foreground",
									isNarrowOverlap ? "text-xs" : "text-sm",
								)}
							>
								{appointment.petName}
							</span>
							{!isNarrowOverlap && appointment.linkedQueueNumber ? (
								<InfoBadge className="shrink-0 font-mono">
									{appointment.linkedQueueNumber}
								</InfoBadge>
							) : null}
						</div>
						<div className="shrink-0">{statusBadgeNode}</div>
					</div>

					<span className="truncate text-xs text-muted-foreground tabular-nums">
						{timeRangeLabel}
						{showVetName ? ` · ${vetShortName}` : ` · ${appointmentTypeLabel}`}
					</span>
				</div>
			) : (
				<div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
					<div className="flex items-start justify-between gap-2">
						<div className="flex min-w-0 flex-1 flex-col">
							<div className="flex items-center gap-2">
								<AppSpeciesIcon
									code={appointment.speciesGroup}
									className="size-3 shrink-0 text-primary"
								/>
								<span className="truncate text-sm font-semibold text-foreground">
									{appointment.petName}
								</span>
								{appointment.linkedQueueNumber ? (
									<InfoBadge className="shrink-0 font-mono">
										{appointment.linkedQueueNumber}
									</InfoBadge>
								) : null}
							</div>

							<span className="truncate text-xs leading-relaxed text-muted-foreground">
								{timeRangeLabel} · {appointment.ownerName}
							</span>
						</div>

						{canDrag ? (
							<GripVertical
								className="size-3 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover/event:opacity-100"
								aria-hidden="true"
							/>
						) : null}
					</div>

					<div className="flex flex-wrap items-center justify-between gap-2">
						<span className="inline-flex min-w-0 items-center gap-1 truncate text-xs text-foreground/80">
							<TypeIcon className="size-3 shrink-0" aria-hidden="true" />
							<span className="truncate">
								{layoutMode === "week" || showVetName
									? `${appointmentTypeLabel} · ${vetShortName}`
									: appointmentTypeLabel}
							</span>
						</span>

						{statusBadgeNode}
					</div>
				</div>
			)}
		</button>
	);
}
