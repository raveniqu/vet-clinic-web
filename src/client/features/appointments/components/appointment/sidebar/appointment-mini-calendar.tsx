import { cn } from "cn";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useAppointmentMiniCalendar } from "#/client/features/appointments/hooks/use-appointment-mini-calendar";
import { BUTTON_TRANSLUCENT_CLASSNAME } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Card,
	CardAction,
	CardContent,
	CardHeader,
	CardTitle,
} from "#/client/shared/shadcn/components/ui/card";

export function AppointmentMiniCalendar() {
	const {
		weekdayLabels,
		monthYearHeading,
		calendarDays,
		handlePreviousMonth,
		handleNextMonth,
		handleSelectDate,
	} = useAppointmentMiniCalendar();

	return (
		<Card className="flex h-full min-h-0 w-full flex-col">
			<CardHeader>
				<CardTitle className="truncate">{monthYearHeading}</CardTitle>
				<CardAction className="flex items-center gap-1">
					<Button
						type="button"
						variant="ghost"
						className={BUTTON_TRANSLUCENT_CLASSNAME}
						size="icon-xs"
						aria-label="เดือนก่อนหน้า"
						onClick={handlePreviousMonth}
					>
						<ChevronLeft aria-hidden="true" />
					</Button>
					<Button
						type="button"
						variant="ghost"
						className={BUTTON_TRANSLUCENT_CLASSNAME}
						size="icon-xs"
						aria-label="เดือนถัดไป"
						onClick={handleNextMonth}
					>
						<ChevronRight aria-hidden="true" />
					</Button>
				</CardAction>
			</CardHeader>
			<CardContent className="flex flex-col gap-3">
				<div className="grid grid-cols-7 gap-1 text-center">
					{weekdayLabels.map((label) => (
						<span
							className="text-xs font-medium text-muted-foreground"
							key={label}
						>
							{label}
						</span>
					))}
				</div>

				<div className="grid grid-cols-7 place-items-center gap-1">
					{calendarDays.map((day) => (
						<Button
							size="icon-xs"
							type="button"
							key={day.dateParam}
							variant={
								day.isSelected ? "default" : day.isToday ? "secondary" : "ghost"
							}
							className={cn(
								"size-8 text-xs",
								!day.isCurrentMonth &&
									!day.isSelected &&
									"text-muted-foreground/50",
							)}
							onClick={() => handleSelectDate(day.dateParam)}
						>
							{day.dayNumber}
						</Button>
					))}
				</div>
			</CardContent>
		</Card>
	);
}
