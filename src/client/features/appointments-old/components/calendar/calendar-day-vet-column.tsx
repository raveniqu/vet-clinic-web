import { cn } from "cn";
import { CalendarPlus, ClockAlert, Plus } from "lucide-react";
import { CalendarEventProvider } from "#/client/features/appointments-old/contexts/calendar-event.context";
import { useCalendarDayVetColumn } from "#/client/features/appointments-old/hooks/use-calendar-day-vet-column";
import { CALENDAR_HOUR_HEIGHT_PX } from "#/client/features/appointments-old/models/appointments-calendar.helpers";
import { AppPopoverContent } from "#/client/shared/components/app-popover";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Popover,
	PopoverDescription,
	PopoverHeader,
	PopoverTitle,
	PopoverTrigger,
} from "#/client/shared/shadcn/components/ui/popover";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import { CalendarEventBlock } from "./calendar-event-block";

export function CalendarDayVetColumn() {
	const {
		columnId,
		columnBodyRef,
		column,
		isAllVetsColumn,
		canBlockFromSlot,
		positionedEvents,
		overlayZones,
		clickableSlots,
		dragPreview,
		isSlotPopoverOpen,
		handleSlotPopoverOpenChange,
		handleBookFromSlot,
		handleBlockFromSlot,
		handleInspectException,
	} = useCalendarDayVetColumn();

	return (
		<div className="flex min-w-0 flex-1 flex-col md:min-w-56">
			{/* Sticky Vet Column Header */}
			<div className="sticky top-0 z-30 flex h-18 shrink-0 flex-col justify-center gap-1 bg-card px-4 py-2">
				<div className="flex items-center justify-between gap-2">
					<span className="truncate text-sm font-semibold text-foreground">
						{column.columnLabel}
					</span>
					<Badge variant="secondary" className="shrink-0 tabular-nums">
						{column.appointments.length}
					</Badge>
				</div>
				<span className="truncate text-xs text-muted-foreground">
					{column.columnSubtitle}
				</span>
			</div>

			<Separator />

			{/* Time-grid Body */}
			<div
				ref={columnBodyRef}
				className="relative w-full flex-1 bg-background"
				style={{
					height: `${(clickableSlots.length / 2) * CALENDAR_HOUR_HEIGHT_PX}px`,
				}}
			>
				{/* Hourly guide separators */}
				{clickableSlots
					.filter((slot) => slot.startMinute % 60 === 0)
					.map((slot) => (
						<div
							key={`hour-line-${slot.startMinute}`}
							style={{ top: `${slot.topPx}px` }}
							className="pointer-events-none absolute inset-x-0"
							aria-hidden="true"
						>
							<Separator className="opacity-50" />
						</div>
					))}

				{/* Click-to-Book / Block interactive 30-min background slots */}
				{clickableSlots.map((slot) => (
					<Popover
						key={`slot-${slot.startMinute}`}
						open={isSlotPopoverOpen(slot.startMinute)}
						onOpenChange={(open) =>
							handleSlotPopoverOpenChange(slot.startMinute, open)
						}
					>
						<PopoverTrigger
							render={
								<button
									type="button"
									style={{
										top: `${slot.topPx}px`,
										height: `${slot.heightPx}px`,
									}}
									aria-label={
										slot.canBook
											? `เลือกช่วงเวลา ${slot.label} น. ของ ${column.columnLabel}`
											: `ช่วงเวลา ${slot.label} น. ของ ${column.columnLabel} (${slot.unavailableReason ?? "ไม่ว่าง"})`
									}
									className={cn(
										"group/slot absolute inset-x-0 z-0 flex items-center justify-center rounded-none text-xs text-transparent transition-colors focus-visible:outline-2 focus-visible:outline-ring",
										slot.canBook
											? "hover:bg-primary/5 hover:text-primary focus-visible:bg-primary/10 focus-visible:text-primary"
											: "cursor-not-allowed hover:bg-muted/35 focus-visible:bg-muted/35",
									)}
								/>
							}
						>
							{slot.canBook ? (
								<span className="inline-flex items-center gap-2 font-medium opacity-0 transition-opacity group-hover/slot:opacity-100 group-focus-visible/slot:opacity-100">
									<Plus className="size-3.5" aria-hidden="true" />
									<span className="tabular-nums">{slot.label} น.</span>
								</span>
							) : null}
						</PopoverTrigger>
						<AppPopoverContent align="center" className="w-64 p-4">
							<PopoverHeader className="gap-2">
								<PopoverTitle className="text-sm font-semibold tabular-nums">
									เวลา {slot.label} น.
								</PopoverTitle>
								<PopoverDescription className="text-xs leading-relaxed">
									{slot.unavailableReason
										? `${column.columnLabel} · ${slot.unavailableReason}`
										: slot.surgeryBlockOnly
											? `${column.columnLabel} · ช่วงกันเวลาผ่าตัด (รับเฉพาะผ่าตัด/ทันตกรรม)`
											: column.columnLabel}
								</PopoverDescription>
							</PopoverHeader>
							<div className="flex flex-col gap-2">
								<Button
									type="button"
									size="sm"
									disabled={!slot.canBook}
									className="w-full justify-start"
									onClick={() =>
										handleBookFromSlot(slot.startMinute, slot.surgeryBlockOnly)
									}
								>
									<CalendarPlus data-icon="inline-start" aria-hidden="true" />
									<span>
										{slot.surgeryBlockOnly
											? "สร้างนัดผ่าตัดเวลานี้"
											: "สร้างนัดหมายเวลานี้"}
									</span>
								</Button>
								{canBlockFromSlot ? (
									<Button
										type="button"
										variant="outline"
										size="sm"
										className="w-full justify-start"
										onClick={() => handleBlockFromSlot(slot.startMinute)}
									>
										<ClockAlert data-icon="inline-start" aria-hidden="true" />
										<span>บล็อก / เปิดรับนัดพิเศษ</span>
									</Button>
								) : null}
							</div>
						</AppPopoverContent>
					</Popover>
				))}

				{/* Schedule / Leave / Exception Overlays */}
				{overlayZones.map((zone) =>
					zone.exceptionId !== undefined ? (
						<button
							key={zone.key}
							type="button"
							style={{
								top: `${zone.topPx}px`,
								height: `${zone.heightPx}px`,
							}}
							onClick={handleInspectException}
							className={cn(
								"absolute inset-x-2 z-5 flex flex-col items-start justify-start gap-0 overflow-hidden rounded-xl p-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-ring",
								zone.kind === "EXTRA_OPEN"
									? "bg-primary/5 text-primary hover:bg-primary/10"
									: "bg-secondary/85 text-muted-foreground hover:bg-secondary",
							)}
						>
							<span className="truncate text-xs font-semibold">
								{zone.label}
							</span>
							{zone.subLabel ? (
								<span className="line-clamp-2 text-xs leading-relaxed opacity-80">
									{zone.subLabel}
								</span>
							) : null}
						</button>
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
					),
				)}

				{/* Drag & Drop Ghost Preview */}
				{dragPreview ? (
					<div
						style={{
							top: `${dragPreview.topPx}px`,
							height: `${dragPreview.heightPx}px`,
						}}
						className={cn(
							"pointer-events-none absolute inset-x-2 z-20 flex flex-col justify-between rounded-xl p-2 shadow-md",
							dragPreview.isAvailable
								? "bg-primary/20 text-primary"
								: "bg-destructive/20 text-destructive",
						)}
					>
						<span className="truncate text-xs font-semibold tabular-nums">
							{dragPreview.petName} · {dragPreview.timeLabel}
						</span>
						{!dragPreview.isAvailable && dragPreview.conflictMessage ? (
							<span className="line-clamp-2 text-xs font-medium">
								{dragPreview.conflictMessage}
							</span>
						) : null}
					</div>
				) : null}

				{/* Positioned Appointment Cards */}
				{positionedEvents.map((positioned) => (
					<CalendarEventProvider
						key={positioned.appointment.appointmentId}
						value={{
							appointment: positioned.appointment,
							layoutMode: "day",
							columnId,
							startMinute: positioned.startMinute,
							endMinute: positioned.endMinute,
							columnIndex: positioned.columnIndex,
							columnCount: positioned.columnCount,
							showVetName: isAllVetsColumn,
						}}
					>
						<CalendarEventBlock />
					</CalendarEventProvider>
				))}
			</div>
		</div>
	);
}
