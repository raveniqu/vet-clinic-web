import { useWalkInEmergencyModal } from "#/client/features/appointments/hooks/queue/use-walk-in-emergency-modal";
import { EmergencyRegistrationDialog } from "#/client/features/emergency-registrations/components/emergency-registration-dialog";
import { EmergencyRegistrationProvider } from "#/client/features/emergency-registrations/contexts/emergency-registration.context";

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
			<EmergencyRegistrationDialog />
		</EmergencyRegistrationProvider>
	);
}
