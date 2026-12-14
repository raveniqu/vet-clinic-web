import { useCallback } from "react";
import { useQueueDetailContext } from "#/client/features/appointments/contexts/queue/queue-detail.context";
import { mapUpdatedOwnerPayloadToCompleteProfileInput } from "#/client/features/appointments/helpers/queue/queue-form-mapper.helper";
import type { OwnerWritePayload } from "#/shared/schemas/owners/owner-inputs.schema";
import { useQueueActions } from "./use-queues";

export function useQueueDetailOwnerSync() {
	const { selectedEntry } = useQueueDetailContext();
	const { completeEmergencyProfile } = useQueueActions({
		suppressCompleteProfileToast: true,
	});

	const handleOwnerUpdated = useCallback(
		async ({
			ownerId,
			payload,
		}: {
			ownerId: number;
			payload: OwnerWritePayload;
		}) => {
			if (!selectedEntry || selectedEntry.ownerId !== ownerId) {
				return;
			}
			await completeEmergencyProfile(
				mapUpdatedOwnerPayloadToCompleteProfileInput(selectedEntry, payload),
			);
		},
		[completeEmergencyProfile, selectedEntry],
	);

	return {
		handleOwnerUpdated,
	};
}
