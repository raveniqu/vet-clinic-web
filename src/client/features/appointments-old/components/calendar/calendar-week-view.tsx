import { cn } from "cn";
import { CalendarOff, Plus } from "lucide-react";
import { Fragment } from "react";
import { CalendarEventProvider } from "#/client/features/appointments-old/contexts/calendar-event.context";
import { useCalendarWeekView } from "#/client/features/appointments-old/hooks/use-calendar-week-view";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import { CalendarEventBlock } from "./calendar-event-block";

export function CalendarWeekView() {
	const {
		timelineScrollRef,
		hourMarks,
		hourHeightPx,
		totalGridHeightPx,
		dayColumns,
		clickableSlots,
		setColumnElement,
		getDragPreviewForColumn,
		jumpToDayView,
		bookSlotOnDate,
	} = useCalendarWeekView();

	return (
		<div
			ref={timelineScrollRef}
			className="min-h-0 min-w-0 flex-1 scrollbar-none overflow-auto overscroll-contain rounded-xl bg-background"
		>
			<div className="flex min-w-full items-stretch">
				{/* Sticky Left Time Gutter */}
				<div className="sticky left-0 z-30 flex w-16 shrink-0 flex-col bg-card">
					<div className="sticky top-0 z-40 flex h-20 shrink-0 items-center justify-center bg-card p-2">
						<span className="text-xs font-medium text-muted-foreground">
							เวลา
						</span>
					</div>
					<Separator />
					<div
						className="relative w-full"
						style={{ height: `${totalGridHeightPx}px` }}
					>
						{hourMarks.slice(0, -1).map((hour, index) => (
							<div
								key={`week-gutter-${hour}`}
								style={{ top: `${index * hourHeightPx}px` }}
								className={
									index === 0
										? "absolute inset-x-0 top-1 pr-2 text-right"
										: "absolute inset-x-0 -translate-y-2 pr-2 text-right"
								}
							>
								<span className="text-xs font-medium text-muted-foreground tabular-nums">
									{String(hour).padStart(2, "0")}:00
								</span>
							</div>
						))}
					</div>
				</div>

				<Separator orientation="vertical" />

				{/* 7-Day Columns */}
				<div className="flex min-w-0 flex-1 items-stretch">
					{dayColumns.map((col, idx) => {
						const dragPreview = getDragPreviewForColumn(col.columnId);

						return (
							<Fragment key={col.columnId}>
								{idx > 0 ? <Separator orientation="vertical" /> : null}
								<div className="flex min-w-44 flex-1 flex-col">
									<Button
										type="button"
										variant="ghost"
										onClick={() => jumpToDayView(col.isoDate)}
										className={cn(
											"sticky top-0 z-30 flex h-20 w-full shrink-0 flex-col items-start justify-between rounded-none p-2 text-left transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring",
											col.isSelected
												? "bg-primary/10"
												: col.isToday
													? "bg-accent/60"
													: "bg-card",
										)}
									>
										<div className="flex w-full items-center justify-between gap-2">
											<span className="text-xs font-medium text-muted-foreground">
												{col.weekdayShort} {col.shortDateLabel}
											</span>
											{col.closure ? (
												<Badge variant="destructive" className="shrink-0">
													<CalendarOff className="size-3" aria-hidden="true" />
													<span>ปิด</span>
												</Badge>
											) : (
												<Badge
													variant={col.isToday ? "default" : "secondary"}
													className="shrink-0 tabular-nums"
												>
													{col.positionedEvents.length}
												</Badge>
											)}
										</div>
										<div className="flex items-center gap-2">
											<span
												className={cn(
													"inline-flex size-7 items-center justify-center rounded-full text-sm font-semibold tabular-nums",
													col.isToday
														? "bg-primary text-primary-foreground"
														: col.isSelected
															? "bg-secondary text-secondary-foreground"
															: "text-foreground",
												)}
											>
												{col.dayNumber}
											</span>
											{col.closure ? (
												<span className="truncate text-xs text-destructive">
													{col.closure.closureName}
												</span>
											) : null}
										</div>
									</Button>

									<Separator />

									<div
										ref={(el) => setColumnElement(col.columnId, el)}
										className={cn(
											"relative w-full flex-1",
											col.closure ? "bg-muted/40" : "bg-background",
										)}
										style={{ height: `${totalGridHeightPx}px` }}
									>
										{hourMarks.slice(0, -1).map((hour, index) => (
											<div
												key={`${col.columnId}-line-${hour}`}
												style={{ top: `${index * hourHeightPx}px` }}
												className="pointer-events-none absolute inset-x-0"
												aria-hidden="true"
											>
												<Separator className="opacity-50" />
											</div>
										))}

										{col.closure === null
											? clickableSlots.map((slot) => (
													<button
														key={`${col.columnId}-slot-${slot.startMinute}`}
														type="button"
														style={{
															top: `${slot.topPx}px`,
															height: `${slot.heightPx}px`,
														}}
														onClick={() =>
															bookSlotOnDate(col.isoDate, slot.startMinute)
														}
														aria-label={`จองนัดวันที่ ${col.shortDateLabel} เวลา ${slot.label} น.`}
														className="group/slot absolute inset-x-0 z-0 flex items-center justify-center bg-transparent text-xs text-transparent transition-colors hover:bg-primary/5 hover:text-primary focus-visible:bg-primary/10 focus-visible:text-primary focus-visible:outline-2 focus-visible:outline-ring"
													>
														<span className="inline-flex items-center gap-2 font-medium opacity-0 transition-opacity group-hover/slot:opacity-100 group-focus-visible/slot:opacity-100">
															<Plus className="size-3.5" aria-hidden="true" />
															<span className="tabular-nums">
																{slot.label} น.
															</span>
														</span>
													</button>
												))
											: null}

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
												{!dragPreview.isAvailable &&
												dragPreview.conflictMessage ? (
													<span className="line-clamp-2 text-xs font-medium">
														{dragPreview.conflictMessage}
													</span>
												) : null}
											</div>
										) : null}

										{col.positionedEvents.map((positioned) => (
											<CalendarEventProvider
												key={positioned.appointment.appointmentId}
												value={{
													appointment: positioned.appointment,
													layoutMode: "week",
													columnId: col.columnId,
													startMinute: positioned.startMinute,
													endMinute: positioned.endMinute,
													columnIndex: positioned.columnIndex,
													columnCount: positioned.columnCount,
												}}
											>
												<CalendarEventBlock />
											</CalendarEventProvider>
										))}
									</div>
								</div>
							</Fragment>
						);
					})}
				</div>
			</div>
		</div>
	);
}
