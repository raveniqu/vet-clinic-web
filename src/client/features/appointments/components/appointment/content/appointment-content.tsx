import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import { Card, CardContent } from "#/client/shared/shadcn/components/ui/card";
import { AppointmentByDate } from "./appointment-by-date";
import { AppointmentByMonth } from "./appointment-by-month";
import { AppointmentByWeek } from "./appointment-by-week";

export function AppointmentContent() {
	const { selectedRange } = useAppointmentsHeaderContext();

	return (
		<Card className="flex h-full min-h-0 w-full flex-col p-0">
			<CardContent className="min-h-0 flex-1 overflow-y-auto p-0">
				{selectedRange === "day" ? <AppointmentByDate /> : null}
				{selectedRange === "week" ? <AppointmentByWeek /> : null}
				{selectedRange === "month" ? <AppointmentByMonth /> : null}
			</CardContent>
		</Card>
	);
}
