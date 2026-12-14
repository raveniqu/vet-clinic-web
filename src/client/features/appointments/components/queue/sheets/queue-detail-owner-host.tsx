import { useQueueDetailOwnerSync } from "#/client/features/appointments/hooks/queue/use-queue-detail-owner-sync";
import { OwnerFormDialog } from "#/client/features/owners/components/form/owner-form-dialog";
import { OwnerFormProvider } from "#/client/features/owners/contexts/owner-form.context";
import { QueueDetailSheet } from "./queue-detail-sheet";

export function QueueDetailOwnerHost() {
	const { handleOwnerUpdated } = useQueueDetailOwnerSync();

	return (
		<OwnerFormProvider onUpdated={handleOwnerUpdated}>
			<QueueDetailSheet />
			<OwnerFormDialog />
		</OwnerFormProvider>
	);
}
