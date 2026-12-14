import { lazy, Suspense } from "react";
import { usePetOwnerCreateBridge } from "#/client/features/pets/hooks/use-pet-owner-create-bridge";

const LazyOwnerFormDialog = lazy(() =>
	import("#/client/features/owners/components/form/owner-form-dialog").then(
		(module) => ({ default: module.OwnerFormDialog }),
	),
);

export function PetOwnerCreateModalBody() {
	usePetOwnerCreateBridge();

	return (
		<Suspense fallback={null}>
			<LazyOwnerFormDialog />
		</Suspense>
	);
}
