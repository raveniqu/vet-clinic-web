import { cn } from "cn";
import { CalendarOff, Plus } from "lucide-react";
import { AppointmentEventProvider } from "#/client/features/appointments/contexts/appointment/appointment-event.context";
import { useAppointmentWeekDayColumn } from "#/client/features/appointments/hooks/appointment/use-appointment-week-day-column";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import { AppointmentEventBlock } from "./appointment-event-block";

export function AppointmentWeekDayColumn() {
	const {
		column,
		setDropColumnRef,
		dropPreviewBox,
		hourHeightPx,
		totalGridHeightPx,
		hourMarks,
		clickableSlots,
		jumpToDayView,
		bookSlotOnHour,
		handleOpenExceptionOverlay,
	} = useAppointmentWeekDayColumn();

	const isClosedAllDay = column.closure !== null || column.isWeeklyHoliday;

	return (
		<div className="flex min-w-44 flex-1 flex-col">
			<Button
				type="button"
				variant="ghost"
				onClick={jumpToDayView}
				className={cn(
					"sticky top-0 z-30 flex h-20 w-full shrink-0 flex-col items-start justify-between rounded-none p-2 text-left backdrop-blur-md transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring",
					column.isSelected
						? "bg-primary/10"
						: column.isToday
							? "bg-accent/60"
							: "bg-card",
				)}
			>
				<div className="flex w-full items-center justify-between gap-2">
					<span className="text-xs font-medium text-muted-foreground">
						{column.weekdayShort} {column.shortDateLabel}
					</span>
					{column.closure ? (
						<Badge variant="destructive" className="shrink-0">
							<CalendarOff className="size-3" aria-hidden="true" />
							<span>ปิด</span>
						</Badge>
					) : column.isWeeklyHoliday ? (
						<Badge variant="secondary" className="shrink-0">
							<span>วันหยุด</span>
						</Badge>
					) : (
						<Badge
							variant={column.isToday ? "default" : "secondary"}
							className="shrink-0 tabular-nums"
						>
							{column.positionedEvents.length}
						</Badge>
					)}
				</div>
				<div className="flex w-full items-center gap-2">
					<span
						className={cn(
							"inline-flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold tabular-nums",
							column.isToday
								? "bg-primary text-primary-foreground"
								: column.isSelected
									? "bg-secondary text-secondary-foreground"
									: "text-foreground",
						)}
					>
						{column.dayNumber}
					</span>
					{column.closure ? (
						<span className="truncate text-xs text-destructive">
							{column.closure.closureName}
						</span>
					) : column.isWeeklyHoliday ? (
						<span className="truncate text-xs text-muted-foreground">
							ปิดประจำสัปดาห์
						</span>
					) : null}
				</div>
			</Button>

			<Separator />

			<div
				ref={setDropColumnRef}
				className={cn(
					"relative w-full flex-1",
					isClosedAllDay ? "bg-muted/40" : "bg-background",
				)}
				style={{ height: `${totalGridHeightPx}px` }}
			>
				{hourMarks.map((hourStartMinute, index) => (
					<div
						key={`${column.columnId}-line-${hourStartMinute}`}
						style={{ top: `${index * hourHeightPx}px` }}
						className="pointer-events-none absolute inset-x-0"
						aria-hidden="true"
					>
						<Separator className="opacity-50" />
					</div>
				))}

				{!isClosedAllDay
					? clickableSlots.map((slot) => (
							<button
								key={`${column.columnId}-slot-${slot.startMinute}`}
								type="button"
								style={{
									top: `${slot.topPx}px`,
									height: `${slot.heightPx}px`,
								}}
								onClick={() => bookSlotOnHour(slot.startMinute)}
								aria-label={`จองนัดวันที่ ${column.shortDateLabel} เวลา ${slot.label} น.`}
								className="group/slot absolute inset-x-0 z-0 flex items-center justify-center bg-transparent text-xs text-transparent transition-colors hover:bg-primary/5 hover:text-primary focus-visible:bg-primary/10 focus-visible:text-primary focus-visible:outline-2 focus-visible:outline-ring"
							>
								<span className="inline-flex items-center gap-2 font-medium opacity-0 transition-opacity group-hover/slot:opacity-100 group-focus-visible/slot:opacity-100">
									<Plus className="size-4" aria-hidden="true" />
									<span className="tabular-nums">{slot.label} น.</span>
								</span>
							</button>
						))
					: null}

				{column.overlayZones.map((zone) => {
					const exceptionId = zone.exceptionId;
					return exceptionId !== undefined ? (
						<div
							key={zone.key}
							style={{
								top: `${zone.topPx}px`,
								height: `${zone.heightPx}px`,
							}}
							className={cn(
								"pointer-events-none absolute inset-x-2 z-5 flex flex-col items-start justify-start gap-1 overflow-hidden rounded-xl p-2 text-left",
								zone.kind === "EXTRA_OPEN"
									? "bg-primary/5 text-primary"
									: "bg-secondary/85 text-muted-foreground",
							)}
						>
							<button
								type="button"
								onClick={() => handleOpenExceptionOverlay(exceptionId)}
								className="pointer-events-auto max-w-full truncate text-left text-xs font-semibold hover:underline focus-visible:outline-2 focus-visible:outline-ring"
							>
								{zone.label}
							</button>
							{zone.subLabel ? (
								<span className="line-clamp-2 text-xs leading-relaxed opacity-80">
									{zone.subLabel}
								</span>
							) : null}
						</div>
					) : (
						<div
							key={zone.key}
							style={{
								top: `${zone.topPx}px`,
								height: `${zone.heightPx}px`,
							}}
							className={cn(
								"pointer-events-none absolute inset-x-0 z-2 flex items-start justify-start p-2",
								zone.kind === "LEAVE" ? "bg-warning/10" : "bg-muted/55",
							)}
						>
							{zone.heightPx >= 36 ? (
								<span className="truncate text-xs font-medium text-muted-foreground">
									{zone.label}
								</span>
							) : null}
						</div>
					);
				})}

				{column.currentTimeLine ? (
					<div
						style={{ top: `${column.currentTimeLine.topPx}px` }}
						className="pointer-events-none absolute inset-x-0 z-20 flex items-center"
						aria-hidden="true"
					>
						<span className="size-2 shrink-0 -translate-x-1 rounded-full bg-destructive" />
						<div className="h-1 flex-1 bg-destructive" />
						<span className="rounded-full bg-destructive px-2 text-xs font-semibold text-primary-foreground tabular-nums">
							{column.currentTimeLine.label}
						</span>
					</div>
				) : null}

				{column.positionedEvents.map((positioned) => (
					<AppointmentEventProvider
						key={positioned.appointment.appointmentId}
						value={{
							appointment: positioned.appointment,
							layoutMode: "week",
							startMinute: positioned.startMinute,
							endMinute: positioned.endMinute,
							columnIndex: positioned.columnIndex,
							columnCount: positioned.columnCount,
							showVetName: false,
						}}
					>
						<AppointmentEventBlock />
					</AppointmentEventProvider>
				))}

				{dropPreviewBox ? (
					<div
						style={{
							top: `${dropPreviewBox.topPx}px`,
							height: `${dropPreviewBox.heightPx}px`,
						}}
						className={cn(
							"pointer-events-none absolute inset-x-1 z-20 flex items-center justify-center rounded-xl px-2 text-center text-xs font-semibold tabular-nums",
							dropPreviewBox.isValid
								? "bg-primary/15 text-primary"
								: "bg-destructive/15 text-destructive",
						)}
					>
						<span className="truncate">{dropPreviewBox.label}</span>
					</div>
				) : null}
			</div>
		</div>
	);
}
