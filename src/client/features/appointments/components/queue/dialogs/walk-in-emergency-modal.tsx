import { lazy, Suspense } from "react";
import { useWalkInEmergencyModal } from "#/client/features/appointments/hooks/queue/use-walk-in-emergency-modal";
import { EmergencyRegistrationProvider } from "#/client/features/emergency-registrations/contexts/emergency-registration.context";

const LazyEmergencyRegistrationDialog = lazy(() =>
	import(
		"#/client/features/emergency-registrations/components/emergency-registration-dialog"
	).then((module) => ({ default: module.EmergencyRegistrationDialog })),
);

export function WalkInEmergencyModal() {
	const {
		open,
		handleOpenChange,
		vetOptions,
		handleQueueSubmit,
		handleDuplicatePhoneJumpToWalkIn,
	} = useWalkInEmergencyModal();

	return (
		<EmergencyRegistrationProvider
			mode="queue"
			open={open}
			onOpenChange={handleOpenChange}
			vetOptions={vetOptions}
			onQueueSubmit={handleQueueSubmit}
			onDuplicatePhoneJumpToWalkIn={handleDuplicatePhoneJumpToWalkIn}
		>
			<Suspense fallback={null}>
				<LazyEmergencyRegistrationDialog />
			</Suspense>
		</EmergencyRegistrationProvider>
	);
}
