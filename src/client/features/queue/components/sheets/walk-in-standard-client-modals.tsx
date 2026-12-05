import { OwnerFormDialog } from "#/client/features/owners/components/form/owner-form-dialog";
import { OwnerFormProvider } from "#/client/features/owners/contexts/owner-form.context";
import { PetFormDialog } from "#/client/features/pets/components/form/pet-form-dialog";
import { PetFormProvider } from "#/client/features/pets/contexts/pet-form.context";
import { useWalkInStandardBridgeContainer } from "#/client/features/queue/hooks/use-walk-in-standard-bridge";
import { WalkInOwnerModalSync } from "./walk-in-owner-modal-sync";
import { WalkInPetModalSync } from "./walk-in-pet-modal-sync";

export function WalkInStandardClientModals() {
	const {
		ownerListItemsForPetDialog,
		registerStandardOwnerFromDialog,
		handleStandardOwnerCreated,
		handleStandardPetCreated,
		requestCreateOwnerFromPetDialog,
	} = useWalkInStandardBridgeContainer();

	return (
		<>
			<OwnerFormProvider
				onCreateSubmit={registerStandardOwnerFromDialog}
				onCreated={handleStandardOwnerCreated}
			>
				<WalkInOwnerModalSync />
				<OwnerFormDialog />
			</OwnerFormProvider>

			<PetFormProvider
				availableOwners={ownerListItemsForPetDialog}
				onPetCreated={handleStandardPetCreated}
				onRequestCreateOwner={requestCreateOwnerFromPetDialog}
			>
				<WalkInPetModalSync />
				<PetFormDialog />
			</PetFormProvider>
		</>
	);
}
