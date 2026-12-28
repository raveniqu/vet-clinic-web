import { AppointmentImpactedProvider } from "#/client/features/appointments/contexts/appointment/appointment-impacted.context";
import { AppointmentImpactedSheetShell } from "./appointment-impacted-sheet-shell";

export function AppointmentImpactedSheet() {
	return (
		<AppointmentImpactedProvider>
			<AppointmentImpactedSheetShell />
		</AppointmentImpactedProvider>
	);
}
