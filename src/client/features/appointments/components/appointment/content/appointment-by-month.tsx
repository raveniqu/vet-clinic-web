import { cn } from "cn";
import { CalendarOff } from "lucide-react";
import { AppointmentEventProvider } from "#/client/features/appointments/contexts/appointment/appointment-event.context";
import { useAppointmentMonthView } from "#/client/features/appointments/hooks/appointment/use-appointment-month-view";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { AppointmentEventBlock } from "./appointment-event-block";

export function AppointmentByMonth() {
	const { weekdayHeaders, monthCells, setSelectedDate } =
		useAppointmentMonthView();

	return (
		<div className="flex min-h-0 flex-1 flex-col gap-1 p-2 md:gap-2 md:p-4">
			<div className="grid shrink-0 grid-cols-7 gap-1 md:gap-2">
				{weekdayHeaders.map((header) => (
					<div
						key={header}
						className="py-2 text-center text-xs font-semibold text-muted-foreground"
					>
						{header}
					</div>
				))}
			</div>

			{/* Compact iOS-style Month Grid on Mobile (< md) */}
			<div className="grid grid-cols-7 gap-1 md:hidden">
				{monthCells.map((cell) => (
					<button
						key={`mobile-${cell.isoDate}`}
						type="button"
						onClick={() => setSelectedDate(cell.isoDate)}
						aria-pressed={cell.isSelected}
						aria-label={`เลือกวันที่ ${cell.dayOfMonth}${cell.closure ? " คลินิกปิดทำการ" : cell.isWeeklyHoliday ? " วันหยุดประจำสัปดาห์" : cell.appointments.length > 0 ? ` มี ${cell.appointments.length} นัดหมาย` : ""}`}
						className={cn(
							"flex min-h-12 min-w-0 flex-col items-center justify-center gap-1 rounded-xl py-1 transition-colors focus-visible:outline-2 focus-visible:outline-ring",
							cell.isSelected
								? "bg-primary/10"
								: cell.closure
									? "bg-destructive/5"
									: cell.isWeeklyHoliday
										? "bg-muted/40"
										: cell.isCurrentMonth
											? "hover:bg-muted/50"
											: "opacity-50",
						)}
					>
						<span
							className={cn(
								"inline-flex size-7 items-center justify-center rounded-full text-sm font-semibold tabular-nums transition-colors",
								cell.isToday
									? "bg-primary text-primary-foreground"
									: cell.isSelected
										? "bg-secondary text-secondary-foreground"
										: "text-foreground",
							)}
						>
							{cell.dayOfMonth}
						</span>

						<span className="flex h-2 items-center justify-center gap-1">
							{cell.closure ? (
								<CalendarOff
									className="size-3 text-destructive"
									aria-hidden="true"
								/>
							) : cell.mobileDots.length > 0 ? (
								cell.mobileDots.map((dot) => (
									<span
										key={dot.appointmentId}
										className={cn("size-1 rounded-full", dot.dotClass)}
										aria-hidden="true"
									/>
								))
							) : null}
						</span>
					</button>
				))}
			</div>

			{/* Rich Multi-pill Month Grid on Tablet/Desktop (md:+) */}
			<div className="hidden min-h-0 flex-1 md:grid md:grid-cols-7 md:gap-2">
				{monthCells.map((cell) => (
					<div
						key={cell.isoDate}
						className={cn(
							"flex min-h-28 min-w-0 flex-col justify-between gap-2 rounded-xl p-2 transition-colors",
							cell.isSelected
								? "bg-primary/10"
								: cell.closure
									? "bg-destructive/5"
									: cell.isWeeklyHoliday
										? "bg-muted/45"
										: cell.isCurrentMonth
											? "bg-muted/35 hover:bg-muted/55"
											: "bg-muted/15 opacity-60 hover:opacity-85",
						)}
					>
						<div className="flex items-center justify-between gap-2">
							<button
								type="button"
								onClick={() => setSelectedDate(cell.isoDate)}
								aria-pressed={cell.isSelected}
								aria-label={`เลือกวันที่ ${cell.dayOfMonth}`}
								className={cn(
									"inline-flex size-7 items-center justify-center rounded-full text-xs font-semibold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-ring",
									cell.isToday
										? "bg-primary text-primary-foreground"
										: cell.isSelected
											? "bg-secondary text-secondary-foreground"
											: "text-foreground hover:bg-accent",
								)}
							>
								{cell.dayOfMonth}
							</button>

							{cell.closure ? (
								<CalendarOff
									className="size-3 shrink-0 text-destructive"
									aria-hidden="true"
								/>
							) : cell.appointments.length > 0 ? (
								<Badge
									variant={cell.isSelected ? "default" : "secondary"}
									className="shrink-0 tabular-nums"
								>
									{cell.appointments.length}
								</Badge>
							) : null}
						</div>

						<div className="flex min-w-0 flex-col gap-2">
							{cell.closure ? (
								<span className="truncate text-xs font-medium text-destructive">
									{cell.closure.closureName}
								</span>
							) : cell.isWeeklyHoliday ? (
								<span className="truncate text-xs text-muted-foreground">
									ปิดประจำสัปดาห์
								</span>
							) : null}

							<div className="flex flex-col gap-2">
								{cell.visiblePills.map((appointment) => (
									<AppointmentEventProvider
										key={appointment.appointmentId}
										value={{
											appointment,
											layoutMode: "month",
											startMinute: 0,
											endMinute: 0,
											columnIndex: 0,
											columnCount: 1,
											showVetName: false,
										}}
									>
										<AppointmentEventBlock />
									</AppointmentEventProvider>
								))}
							</div>

							{cell.overflowCount > 0 ? (
								<button
									type="button"
									onClick={() => setSelectedDate(cell.isoDate)}
									className="truncate text-left text-xs font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring"
								>
									+อีก {cell.overflowCount} นัด
								</button>
							) : null}
						</div>
					</div>
				))}
			</div>
		</div>
	);
}
