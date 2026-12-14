import { AppointmentRecallProvider } from "#/client/features/appointments/contexts/appointment/appointment-recall.context";
import { AppointmentRecallSheetShell } from "./appointment-recall-sheet-shell";

export function AppointmentRecallSheet() {
	return (
		<AppointmentRecallProvider>
			<AppointmentRecallSheetShell />
		</AppointmentRecallProvider>
	);
}
