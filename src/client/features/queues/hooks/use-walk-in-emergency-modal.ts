import { useCallback } from "react";
import type { EmergencyQueueSubmitPayload } from "#/client/features/emergency-registrations/contexts/emergency-registration.context";
import { useQueueOverlayContext } from "#/client/features/queues/contexts/queue-overlay.context";
import { useWalkInCaseContext } from "#/client/features/queues/contexts/walk-in-case.context";
import { useWalkInRegistrationContext } from "#/client/features/queues/contexts/walk-in-registration.context";
import { mapEmergencyRegistrationToQueueInput } from "#/client/features/queues/helpers/queue-form-mapper.helper";
import { useQueueActions } from "./use-queues";

export function useWalkInEmergencyModal() {
	const { closeWalkInSheet, openQueueDetail } = useQueueOverlayContext();
	const { emergencyModalOpen, setEmergencyModalOpen, setWalkInSearchQuery } =
		useWalkInCaseContext();
	const { refetchDirectory } = useWalkInRegistrationContext();
	const { createEmergencyWalkIn } = useQueueActions();

	const handleQueueSubmit = useCallback(
		async (payload: EmergencyQueueSubmitPayload) => {
			const result = await createEmergencyWalkIn(
				mapEmergencyRegistrationToQueueInput(payload),
			);
			void refetchDirectory();
			setEmergencyModalOpen(false);
			closeWalkInSheet();
			openQueueDetail(result.queueEntry.queueEntryId);
		},
		[
			closeWalkInSheet,
			createEmergencyWalkIn,
			openQueueDetail,
			refetchDirectory,
			setEmergencyModalOpen,
		],
	);

	const handleDuplicatePhoneJumpToWalkIn = useCallback(
		(phoneNumber: string) => {
			setEmergencyModalOpen(false);
			setWalkInSearchQuery(phoneNumber);
			void refetchDirectory();
		},
		[refetchDirectory, setEmergencyModalOpen, setWalkInSearchQuery],
	);

	return {
		open: emergencyModalOpen,
		handleOpenChange: setEmergencyModalOpen,
		handleQueueSubmit,
		handleDuplicatePhoneJumpToWalkIn,
	};
}
