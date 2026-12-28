import { AppointmentDetailProvider } from "#/client/features/appointments/contexts/appointment/appointment-detail.context";
import { AppointmentDetailSheetShell } from "./appointment-detail-sheet-shell";

export function AppointmentDetailSheet() {
	return (
		<AppointmentDetailProvider>
			<AppointmentDetailSheetShell />
		</AppointmentDetailProvider>
	);
}
