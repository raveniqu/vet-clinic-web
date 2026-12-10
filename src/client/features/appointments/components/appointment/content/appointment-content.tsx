import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import { Card, CardContent } from "#/client/shared/shadcn/components/ui/card";

export function AppointmentContent() {
	const { selectedRange } = useAppointmentsHeaderContext();

	return (
		<Card className="flex h-full min-h-0 w-full flex-col">
			<CardContent className="min-h-0 flex-1 overflow-y-auto">
				{selectedRange === "day" ? <>Day Calendar</> : null}
				{selectedRange === "week" ? <>Week Calendar</> : null}
				{selectedRange === "month" ? <>Month Calendar</> : null}
			</CardContent>
		</Card>
	);
}
