import { NewAppointmentAppointmentService } from "./new-appointment-field-appointment-service";
import { NewAppointmentAppointmentType } from "./new-appointment-field-appointment-type";

export function NewAppointmentSheetStep2() {
	return (
		<>
			<NewAppointmentAppointmentType />
			<NewAppointmentAppointmentService />
		</>
	);
}
