import { NewAppointmentFieldDateTime } from "./new-appointment-field-date-time";
import { NewAppointmentFieldOwner } from "./new-appointment-field-owner";

export function NewAppointmentSheetStep1() {
	return (
		<>
			<NewAppointmentFieldOwner />
			<NewAppointmentFieldDateTime />
		</>
	);
}
