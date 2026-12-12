import { NewAppointmentFieldDateTime } from "#/client/features/appointments/components/appointment/form/new-appointment-field-date-time";
import { NewAppointmentFieldOwner } from "#/client/features/appointments/components/appointment/form/new-appointment-field-owner";

export function NewAppointmentSheetStep1() {
	return (
		<>
			<NewAppointmentFieldOwner />
			<NewAppointmentFieldDateTime />
		</>
	);
}
