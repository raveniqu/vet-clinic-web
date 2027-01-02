import { cn } from "cn";
import type { LucideIcon } from "lucide-react";
import {
	Activity,
	Bandage,
	CalendarCheck,
	ClipboardList,
	FlaskConical,
	HeartPulse,
	ScanHeart,
	Scissors,
	ShieldCheck,
	Stethoscope,
	Syringe,
	ToothbrushSparkles,
} from "lucide-react";
import { useAppointmentEventBlock } from "#/client/features/appointments/hooks/appointment/use-appointment-event-block";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import type { AppointmentTypeDto } from "#/shared/schemas/appointments/appointment-enums.schema";

const APPOINTMENT_TYPE_ICONS: Record<AppointmentTypeDto, LucideIcon> = {
	CONSULTATION: Stethoscope,
	HEALTH_CHECK: HeartPulse,
	VACCINATION: Syringe,
	FOLLOW_UP: CalendarCheck,
	MEDICAL_TREATMENT: Activity,
	SURGERY: Scissors,
	DENTAL: ToothbrushSparkles,
	LABORATORY: FlaskConical,
	DIAGNOSTIC: ScanHeart,
	PREVENTIVE_CARE: ShieldCheck,
	WOUND_CARE: Bandage,
	OTHER: ClipboardList,
};

export function AppointmentEventBlock() {
	const {
		appointment,
		layoutMode,
		typeMeta,
		appointmentTypeLabel,
		bookingMeta,
		timeRangeLabel,
		isSub30Min,
		isCompactHeight,
		isNarrowOverlap,
		geometryStyle,
		canDrag,
		isBeingDragged,
		dragDisabledReason,
		setNodeRef,
		dragAttributes,
		dragListeners,
		handleClick,
	} = useAppointmentEventBlock();

	const TypeIcon = APPOINTMENT_TYPE_ICONS[appointment.appointmentType];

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
						{statusBadgeNode}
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
					</div>
				</div>
			</button>
		);
	}

	return (
		<button
			ref={setNodeRef}
			type="button"
			style={geometryStyle}
			onClick={handleClick}
			{...(canDrag ? dragAttributes : undefined)}
			{...(canDrag ? dragListeners : undefined)}
			title={
				canDrag
					? "ลากเพื่อเลื่อนนัดหมาย หรือคลิกเพื่อดูรายละเอียด"
					: (dragDisabledReason ?? undefined)
			}
			aria-label={`${appointment.petName} เวลา ${timeRangeLabel} ${appointmentTypeLabel} สถานะ ${bookingMeta.label}`}
			className={cn(
				"group/event absolute z-10 flex items-stretch gap-2 overflow-hidden rounded-xl text-left shadow-xs transition-[opacity,transform] duration-150 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
				canDrag
					? "cursor-grab touch-none active:cursor-grabbing"
					: "cursor-pointer",
				isBeingDragged ? "opacity-45" : "opacity-100",
				isCompactHeight ? "px-2 py-1" : "p-2",
				typeMeta.surfaceClass,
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
							{!isNarrowOverlap && appointment.source === "WALK_IN" ? (
								<GhostBadge className="shrink-0">Walk-in</GhostBadge>
							) : null}
							{!isNarrowOverlap && appointment.priorityLevel === "EMERGENCY" ? (
								<NegativeBadge className="shrink-0">ฉุกเฉิน</NegativeBadge>
							) : !isNarrowOverlap && appointment.priorityLevel === "URGENT" ? (
								<WarningBadge className="shrink-0">เร่งด่วน</WarningBadge>
							) : !isNarrowOverlap && appointment.linkedEncounterNumber ? (
								<InfoBadge className="shrink-0 font-mono">
									{appointment.linkedEncounterNumber}
								</InfoBadge>
							) : null}
						</div>
						<div className="shrink-0">{statusBadgeNode}</div>
					</div>

					<span className="truncate text-xs text-muted-foreground tabular-nums">
						{timeRangeLabel} · {appointmentTypeLabel}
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
								{appointment.source === "WALK_IN" ? (
									<GhostBadge className="shrink-0">Walk-in</GhostBadge>
								) : null}
								{appointment.priorityLevel === "EMERGENCY" ? (
									<NegativeBadge className="shrink-0">ฉุกเฉิน</NegativeBadge>
								) : appointment.priorityLevel === "URGENT" ? (
									<WarningBadge className="shrink-0">เร่งด่วน</WarningBadge>
								) : null}
								{appointment.linkedEncounterNumber ? (
									<InfoBadge className="shrink-0 font-mono">
										{appointment.linkedEncounterNumber}
									</InfoBadge>
								) : null}
							</div>

							<span className="truncate text-xs leading-relaxed text-muted-foreground">
								{timeRangeLabel} · {appointment.ownerName}
							</span>
						</div>
					</div>

					<div className="flex flex-wrap items-center justify-between gap-2">
						<span className="inline-flex min-w-0 items-center gap-1 truncate text-xs text-foreground/80">
							<TypeIcon className="size-3 shrink-0" aria-hidden="true" />
							<span className="truncate">{appointmentTypeLabel}</span>
						</span>

						{statusBadgeNode}
					</div>
				</div>
			)}
		</button>
	);
}
