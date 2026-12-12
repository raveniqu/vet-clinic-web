import { NewAppointmentAppointmentService } from "#/client/features/appointments/components/appointment/form/new-appointment-field-appointment-service";
import { NewAppointmentAppointmentType } from "#/client/features/appointments/components/appointment/form/new-appointment-field-appointment-type";

export function NewAppointmentSheetStep2() {
	return (
		<>
			<NewAppointmentAppointmentType />
			<NewAppointmentAppointmentService />
		</>
	);
}
