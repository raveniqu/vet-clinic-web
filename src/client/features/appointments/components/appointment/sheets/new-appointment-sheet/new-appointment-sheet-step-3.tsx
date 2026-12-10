import { NewAppointmentFieldChannel } from "./new-appointment-field-channel";
import { NewAppointmentFieldReason } from "./new-appointment-field-reason";

export function NewAppointmentSheetStep3() {
	return (
		<>
			<NewAppointmentFieldChannel />
			<NewAppointmentFieldReason />
		</>
	);
}
