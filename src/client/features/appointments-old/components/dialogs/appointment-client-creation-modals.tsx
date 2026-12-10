import { useAppointmentClientCreationContainer } from "#/client/features/appointments-old/hooks/use-appointment-client-creation-bridge";
import { OwnerFormDialog } from "#/client/features/owners/components/form/owner-form-dialog";
import { OwnerFormProvider } from "#/client/features/owners/contexts/owner-form.context";
import { PetFormDialog } from "#/client/features/pets/components/form/pet-form-dialog";
import { PetFormProvider } from "#/client/features/pets/contexts/pet-form.context";
import { AppointmentOwnerModalSync } from "./appointment-owner-modal-sync";
import { AppointmentPetModalSync } from "./appointment-pet-modal-sync";

export function AppointmentClientCreationModals() {
	const {
		ownerListItemsForPetDialog,
		registerOwnerFromDialog,
		handleClientOwnerCreated,
		handleClientPetCreated,
		requestCreateOwnerFromBooking,
	} = useAppointmentClientCreationContainer();

	return (
		<>
			<OwnerFormProvider
				onCreateSubmit={registerOwnerFromDialog}
				onCreated={handleClientOwnerCreated}
			>
				<AppointmentOwnerModalSync />
				<OwnerFormDialog />
			</OwnerFormProvider>

			<PetFormProvider
				availableOwners={ownerListItemsForPetDialog}
				onPetCreated={handleClientPetCreated}
				onRequestCreateOwner={requestCreateOwnerFromBooking}
			>
				<AppointmentPetModalSync />
				<PetFormDialog />
			</PetFormProvider>
		</>
	);
}
