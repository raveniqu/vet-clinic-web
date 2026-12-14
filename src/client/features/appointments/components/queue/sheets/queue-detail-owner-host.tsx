import { lazy, Suspense } from "react";
import { useQueueDetailOwnerSync } from "#/client/features/appointments/hooks/queue/use-queue-detail-owner-sync";
import { OwnerFormProvider } from "#/client/features/owners/contexts/owner-form.context";
import { QueueDetailSheet } from "./queue-detail-sheet";

const LazyOwnerFormDialog = lazy(() =>
	import("#/client/features/owners/components/form/owner-form-dialog").then(
		(module) => ({ default: module.OwnerFormDialog }),
	),
);

export function QueueDetailOwnerHost() {
	const { handleOwnerUpdated } = useQueueDetailOwnerSync();

	return (
		<OwnerFormProvider onUpdated={handleOwnerUpdated}>
			<QueueDetailSheet />
			<Suspense fallback={null}>
				<LazyOwnerFormDialog />
			</Suspense>
		</OwnerFormProvider>
	);
}
