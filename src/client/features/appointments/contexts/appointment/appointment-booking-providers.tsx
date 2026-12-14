import type { ReactNode } from "react";
import { AppointmentClientRegistrationProvider } from "#/client/features/appointments/contexts/appointment/appointment-client-registration.context";
import { AppointmentNewBookingProvider } from "#/client/features/appointments/contexts/appointment/appointment-new-booking.context";
import { useAppointmentNewSheetContext } from "#/client/features/appointments/contexts/appointment/appointment-new-sheet.context";

export function AppointmentBookingProviders({
	children,
}: {
	children: ReactNode;
}) {
	const { open } = useAppointmentNewSheetContext();

	return (
		<AppointmentClientRegistrationProvider enabled={open}>
			<AppointmentNewBookingProvider>{children}</AppointmentNewBookingProvider>
		</AppointmentClientRegistrationProvider>
	);
}
