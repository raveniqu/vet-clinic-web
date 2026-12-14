import { AppointmentScheduleExceptionProvider } from "#/client/features/appointments/contexts/appointment/appointment-schedule-exception.context";
import { AppointmentScheduleExceptionSheetShell } from "./appointment-schedule-exception-sheet-shell";

export function AppointmentScheduleExceptionSheet() {
	return (
		<AppointmentScheduleExceptionProvider>
			<AppointmentScheduleExceptionSheetShell />
		</AppointmentScheduleExceptionProvider>
	);
}
