import { cn } from "cn";
import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import { Card, CardContent } from "#/client/shared/shadcn/components/ui/card";
import { AppointmentByDate } from "./appointment-by-date";
import { AppointmentByMonth } from "./appointment-by-month";
import { AppointmentByWeek } from "./appointment-by-week";

export function AppointmentContent() {
	const { selectedRange } = useAppointmentsHeaderContext();

	return (
		<Card
			className={cn(
				"flex min-h-0 w-full flex-col p-0",
				selectedRange === "month"
					? "h-auto xl:h-full"
					: "h-144 sm:h-160 @4xl/appointment:h-full",
			)}
		>
			<CardContent className="flex min-h-0 flex-1 flex-col overflow-y-auto p-0">
				{selectedRange === "day" ? <AppointmentByDate /> : null}
				{selectedRange === "week" ? <AppointmentByWeek /> : null}
				{selectedRange === "month" ? <AppointmentByMonth /> : null}
			</CardContent>
		</Card>
	);
}
