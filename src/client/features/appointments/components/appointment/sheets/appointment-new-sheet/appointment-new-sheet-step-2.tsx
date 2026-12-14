import { AppointmentNewAppointmentService } from "#/client/features/appointments/components/appointment/form/appointment-new-field-appointment-service";
import { AppointmentNewAppointmentType } from "#/client/features/appointments/components/appointment/form/appointment-new-field-appointment-type";

export function AppointmentNewSheetStep2() {
	return (
		<div className="flex flex-col gap-6">
			<AppointmentNewAppointmentType />
			<AppointmentNewAppointmentService />
		</div>
	);
}
