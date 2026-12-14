import { AppointmentNewFieldChannel } from "#/client/features/appointments/components/appointment/form/appointment-new-field-channel";
import { AppointmentNewFieldReason } from "#/client/features/appointments/components/appointment/form/appointment-new-field-reason";

export function AppointmentNewSheetStep3() {
	return (
		<>
			<AppointmentNewFieldChannel />
			<AppointmentNewFieldReason />
		</>
	);
}
