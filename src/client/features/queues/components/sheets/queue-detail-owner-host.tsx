import { PetFormProvider } from "#/client/features/pets/contexts/pet-form.context";
import { useQueueDetailPetSync } from "#/client/features/queues/hooks/use-queue-detail-owner-sync";
import { QueueDetailProfileDialogsHost } from "./queue-detail-profile-dialogs-host";

export function QueueDetailOwnerHost() {
	const { handlePetUpdated } = useQueueDetailPetSync();

	return (
		<PetFormProvider onPetUpdated={handlePetUpdated}>
			<QueueDetailProfileDialogsHost />
		</PetFormProvider>
	);
}
