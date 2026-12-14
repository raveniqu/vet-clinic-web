import { AppointmentNewFieldDateTime } from "#/client/features/appointments/components/appointment/form/appointment-new-field-date-time";
import { AppointmentNewFieldOwner } from "#/client/features/appointments/components/appointment/form/appointment-new-field-owner";

export function AppointmentNewSheetStep1() {
	return (
		<div className="flex flex-col gap-6">
			<AppointmentNewFieldOwner />
			<AppointmentNewFieldDateTime />
		</div>
	);
}
