import { lazy, Suspense } from "react";
import { useAppointmentEmergencyModal } from "#/client/features/appointments/hooks/appointment/use-appointment-emergency-modal";
import { EmergencyRegistrationProvider } from "#/client/features/emergency-registrations/contexts/emergency-registration.context";

const LazyEmergencyRegistrationDialog = lazy(() =>
	import(
		"#/client/features/emergency-registrations/components/emergency-registration-dialog"
	).then((module) => ({ default: module.EmergencyRegistrationDialog })),
);

export function AppointmentEmergencyModal() {
	const {
		open,
		handleOpenChange,
		handleWalkInSubmit,
		handleDuplicatePhoneJumpToWalkIn,
	} = useAppointmentEmergencyModal();

	return (
		<EmergencyRegistrationProvider
			mode="walk-in"
			open={open}
			onOpenChange={handleOpenChange}
			onWalkInSubmit={handleWalkInSubmit}
			onDuplicatePhoneJumpToWalkIn={handleDuplicatePhoneJumpToWalkIn}
		>
			<Suspense fallback={null}>
				<LazyEmergencyRegistrationDialog />
			</Suspense>
		</EmergencyRegistrationProvider>
	);
}
