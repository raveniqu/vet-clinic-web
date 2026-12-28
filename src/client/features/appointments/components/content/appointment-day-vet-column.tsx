import { cn } from "cn";
import {
	CalendarPlus,
	ClockAlert,
	PanelRightClose,
	PanelRightOpen,
	Plus,
} from "lucide-react";
import { AppointmentEventProvider } from "#/client/features/appointments/contexts/appointment/appointment-event.context";
import { useAppointmentDayVetColumn } from "#/client/features/appointments/hooks/appointment/use-appointment-day-vet-column";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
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
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/client/shared/shadcn/components/ui/tooltip";
import { AppointmentEventBlock } from "./appointment-event-block";

export function AppointmentDayVetColumn() {
	const {
		column,
		isAllVetsColumn,
		isCollapsible,
		isCollapsed,
		toggleColumnCollapse,
		setDropColumnRef,
		dropPreviewBox,
		hourHeightPx,
		positionedEvents,
		overlayZones,
		clickableSlots,
		isSlotPopoverOpen,
		handleSlotPopoverOpenChange,
		handleBookFromSlot,
		handleManageExceptionFromSlot,
		handleOpenExceptionOverlay,
	} = useAppointmentDayVetColumn();

	if (isCollapsed) {
		return (
			<div className="flex w-12 shrink-0 flex-col bg-muted/20">
				<div className="sticky top-0 z-30 flex h-18 shrink-0 flex-col items-center justify-center gap-1 bg-card p-1">
					<Tooltip>
						<TooltipTrigger
							render={
								<Button
									type="button"
									variant="ghost"
									size="icon-xs"
									onClick={toggleColumnCollapse}
									aria-label={`ขยายคอลัมน์${column.columnLabel}`}
								/>
							}
						>
							<PanelRightOpen className="size-4" aria-hidden="true" />
						</TooltipTrigger>
						<TooltipContent side="left">
							ขยายคอลัมน์ &quot;{column.columnLabel}&quot;
						</TooltipContent>
					</Tooltip>
					{column.appointments.length > 0 ? (
						<Badge variant="secondary" className="tabular-nums">
							{column.appointments.length}
						</Badge>
					) : null}
				</div>

				<Separator />

				<div
					ref={setDropColumnRef}
					className="relative flex w-full flex-1 flex-col items-center justify-start bg-muted/15 p-2"
					style={{
						height: `${(clickableSlots.length / 2) * hourHeightPx}px`,
					}}
				>
					<Tooltip>
						<TooltipTrigger
							render={
								<button
									type="button"
									onClick={toggleColumnCollapse}
									aria-label={`ขยายคอลัมน์${column.columnLabel}`}
									className="sticky top-22 flex flex-col items-center gap-2 rounded-xl px-1 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
								/>
							}
						>
							<span className="[writing-mode:vertical-rl]">
								{column.columnLabel}
							</span>
						</TooltipTrigger>
						<TooltipContent side="left">
							คลิกเพื่อขยายคอลัมน์ &quot;{column.columnLabel}&quot;
						</TooltipContent>
					</Tooltip>

					{dropPreviewBox ? (
						<div
							style={{
								top: `${dropPreviewBox.topPx}px`,
								height: `${dropPreviewBox.heightPx}px`,
							}}
							className={cn(
								"pointer-events-none absolute inset-x-1 z-20 flex items-center justify-center rounded-xl px-1 text-center text-xs font-semibold",
								dropPreviewBox.isValid
									? "bg-primary/15 text-primary"
									: "bg-destructive/15 text-destructive",
							)}
						/>
					) : null}
				</div>
			</div>
		);
	}

	return (
		<div className="flex min-w-0 flex-1 flex-col md:min-w-56">
			{/* Sticky Vet Column Header */}
			<div className="sticky top-0 z-30 flex h-18 shrink-0 flex-col justify-center gap-1 bg-card px-4 py-2">
				<div className="flex items-center justify-between gap-2">
					<span className="truncate text-sm font-semibold text-foreground">
						{column.columnLabel}
					</span>
					<div className="flex shrink-0 items-center gap-1">
						<Badge variant="secondary" className="shrink-0 tabular-nums">
							{column.appointments.length}
						</Badge>
						{isCollapsible ? (
							<Tooltip>
								<TooltipTrigger
									render={
										<Button
											type="button"
											variant="ghost"
											size="icon-xs"
											onClick={toggleColumnCollapse}
											aria-label={`ยุบคอลัมน์${column.columnLabel}`}
										/>
									}
								>
									<PanelRightClose className="size-4" aria-hidden="true" />
								</TooltipTrigger>
								<TooltipContent side="left">
									ยุบคอลัมน์ &quot;{column.columnLabel}&quot;
								</TooltipContent>
							</Tooltip>
						) : null}
					</div>
				</div>
				<span className="truncate text-xs text-muted-foreground">
					{column.columnSubtitle}
				</span>
			</div>

			<Separator />

			{/* Time-grid Body */}
			<div
				ref={setDropColumnRef}
				className="relative w-full flex-1 bg-background"
				style={{
					height: `${(clickableSlots.length / 2) * hourHeightPx}px`,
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

				{/* Click-to-Book interactive 30-min background slots */}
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
									<Plus className="size-4" aria-hidden="true" />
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
							<div className="flex flex-col gap-2 pt-2">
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
								{slot.canManageException ? (
									<Button
										type="button"
										variant="ghost"
										size="sm"
										className={`w-full justify-start ${BUTTON_TRANSLUCENT_HOVER}`}
										onClick={() =>
											handleManageExceptionFromSlot(
												slot.startMinute,
												slot.isOffDutySlot,
											)
										}
									>
										<ClockAlert data-icon="inline-start" aria-hidden="true" />
										<span>
											{slot.isOffDutySlot
												? "เปิดรับนัดพิเศษเวลานี้"
												: "บล็อกเวลา / จัดการช่วงนี้"}
										</span>
									</Button>
								) : null}
							</div>
						</AppPopoverContent>
					</Popover>
				))}

				{/* Schedule / Leave / Exception Overlays */}
				{overlayZones.map((zone) => {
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

				{/* Positioned Appointment Cards */}
				{positionedEvents.map((positioned) => (
					<AppointmentEventProvider
						key={positioned.appointment.appointmentId}
						value={{
							appointment: positioned.appointment,
							layoutMode: "day",
							startMinute: positioned.startMinute,
							endMinute: positioned.endMinute,
							columnIndex: positioned.columnIndex,
							columnCount: positioned.columnCount,
							showVetName: isAllVetsColumn,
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
