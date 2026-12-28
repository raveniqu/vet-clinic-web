import { cn } from "cn";
import { CalendarOff } from "lucide-react";
import { useAppointmentMonthView } from "#/client/features/appointments/hooks/appointment/use-appointment-month-view";

export function AppointmentByMonthMobile() {
	const { monthCells, setSelectedDate } = useAppointmentMonthView();

	return (
		<div className="grid grid-cols-7 gap-1 md:gap-2 xl:hidden">
			{monthCells.map((cell) => (
				<button
					key={`mobile-${cell.isoDate}`}
					type="button"
					onClick={() => setSelectedDate(cell.isoDate)}
					aria-pressed={cell.isSelected}
					aria-label={`เลือกวันที่ ${cell.dayOfMonth}${cell.closure ? " คลินิกปิดทำการ" : cell.isWeeklyHoliday ? " วันหยุดประจำสัปดาห์" : cell.appointments.length > 0 ? ` มี ${cell.appointments.length} นัดหมาย` : ""}`}
					className={cn(
						"flex min-h-12 min-w-0 flex-col items-center justify-center gap-1 rounded-xl py-1 transition-colors focus-visible:outline-2 focus-visible:outline-ring md:min-h-14 md:gap-2 md:py-2",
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
	);
}
