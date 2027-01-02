import type { ReactNode } from "react";
import { useOwnerFormContext } from "#/client/features/owners/contexts/owner-form.context";
import { PetFormProvider } from "#/client/features/pets/contexts/pet-form.context";
import { useWalkInRegistrationContext } from "./walk-in-registration.context";
import { WalkInRegistrationDialogsHost } from "./walk-in-registration-dialogs-host";

export function WalkInPetRegistrationBridge({
	children,
}: {
	children: ReactNode;
}) {
	const { openCreate: openOwnerCreate } = useOwnerFormContext();
	const { owners, handlePetCreated } = useWalkInRegistrationContext();

	return (
		<PetFormProvider
			availableOwners={[...owners]}
			onPetCreated={handlePetCreated}
			onRequestCreateOwner={openOwnerCreate}
		>
			<WalkInRegistrationDialogsHost>{children}</WalkInRegistrationDialogsHost>
		</PetFormProvider>
	);
}
