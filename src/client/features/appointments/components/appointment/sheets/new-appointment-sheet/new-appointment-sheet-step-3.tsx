import { NewAppointmentFieldChannel } from "#/client/features/appointments/components/appointment/form/new-appointment-field-channel";
import { NewAppointmentFieldReason } from "#/client/features/appointments/components/appointment/form/new-appointment-field-reason";

export function NewAppointmentSheetStep3() {
	return (
		<>
			<NewAppointmentFieldChannel />
			<NewAppointmentFieldReason />
		</>
	);
}
