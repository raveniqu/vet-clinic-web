import { AppointmentNewFieldDateTime } from "#/client/features/appointments/components/appointment/form/appointment-new-field-date-time";
import { AppointmentNewFieldOwner } from "#/client/features/appointments/components/appointment/form/appointment-new-field-owner";

export function AppointmentNewSheetStep1() {
	return (
		<>
			<AppointmentNewFieldOwner />
			<AppointmentNewFieldDateTime />
		</>
	);
}
