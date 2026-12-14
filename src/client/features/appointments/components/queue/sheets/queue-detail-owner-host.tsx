import { useQueueDetailPetSync } from "#/client/features/appointments/hooks/queue/use-queue-detail-owner-sync";
import { PetFormProvider } from "#/client/features/pets/contexts/pet-form.context";
import { QueueDetailProfileDialogsHost } from "./queue-detail-profile-dialogs-host";

export function QueueDetailOwnerHost() {
	const { handlePetUpdated } = useQueueDetailPetSync();

	return (
		<PetFormProvider onPetUpdated={handlePetUpdated}>
			<QueueDetailProfileDialogsHost />
		</PetFormProvider>
	);
}
