import { cn } from "cn";
import { CalendarOff } from "lucide-react";
import { AppointmentEventProvider } from "#/client/features/appointments/contexts/appointment/appointment-event.context";
import { useAppointmentMonthView } from "#/client/features/appointments/hooks/appointment/use-appointment-month-view";
import { BUTTON_TRANSLUCENT_IDLE } from "#/client/shared/components/app-link";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { AppointmentEventBlock } from "./appointment-event-block";

export function AppointmentByMonthDesktop() {
	const { monthCells, setSelectedDate } = useAppointmentMonthView();
	return (
		<div className="hidden flex-1 xl:grid xl:auto-rows-fr xl:grid-cols-7 xl:gap-2">
			{monthCells.map((cell) => (
				<div
					key={cell.isoDate}
					className={cn(
						"flex min-h-28 min-w-0 flex-col justify-between gap-2 overflow-hidden rounded-xl p-2 transition-colors",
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
										: `text-foreground hover:bg-accent ${BUTTON_TRANSLUCENT_IDLE}`,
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
	);
}
