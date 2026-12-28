import { useCallback } from "react";
import { usePetFormContext } from "#/client/features/pets/contexts/pet-form.context";
import type { PetUpdatedPayload } from "#/client/features/pets/hooks/use-pet-form";
import { useQueueDetailContext } from "#/client/features/queues/contexts/queue-detail.context";
import {
	mapUpdatedOwnerPayloadToCompleteProfileInput,
	mapUpdatedPetPayloadToCompleteProfileInput,
} from "#/client/features/queues/helpers/queue-form-mapper.helper";
import type { OwnerWritePayload } from "#/shared/schemas/owners/owner-inputs.schema";
import { useQueueActions } from "./use-queues";

export function useQueueDetailOwnerSync() {
	const { selectedEntry } = useQueueDetailContext();
	const { openEdit: openPetEdit } = usePetFormContext();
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
			if (selectedEntry.registrationCompleteness === "EMERGENCY_MINIMAL") {
				openPetEdit(selectedEntry.petId);
			}
		},
		[completeEmergencyProfile, openPetEdit, selectedEntry],
	);

	return {
		handleOwnerUpdated,
	};
}

export function useQueueDetailPetSync() {
	const { selectedEntry } = useQueueDetailContext();
	const { completeEmergencyProfile } = useQueueActions({
		suppressCompleteProfileToast: true,
	});

	const handlePetUpdated = useCallback(
		(payload: PetUpdatedPayload) => {
			if (!selectedEntry) {
				return;
			}
			void completeEmergencyProfile(
				mapUpdatedPetPayloadToCompleteProfileInput(selectedEntry, payload),
			);
		},
		[completeEmergencyProfile, selectedEntry],
	);

	return {
		handlePetUpdated,
	};
}
