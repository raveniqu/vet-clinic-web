import type { ReactNode } from "react";
import { createContext, useContext, useEffect, useMemo } from "react";
import { OwnerFormDialog } from "#/client/features/owners/components/form/owner-form-dialog";
import { useOwnerFormContext } from "#/client/features/owners/contexts/owner-form.context";
import { PetFormDialog } from "#/client/features/pets/components/form/pet-form-dialog";
import { usePetFormContext } from "#/client/features/pets/contexts/pet-form.context";
import type { PetCreateOpenOptions } from "#/client/features/pets/hooks/use-pet-form";
import { useWalkInRegistrationContext } from "./walk-in-registration.context";

interface WalkInDialogTriggersContextValue {
	openCreateOwnerDialog: () => void;
	openCreatePetDialog: (options?: PetCreateOpenOptions) => void;
}

const WalkInDialogTriggersContext =
	createContext<WalkInDialogTriggersContextValue | null>(null);

export function WalkInRegistrationDialogsHost({
	children,
}: {
	children: ReactNode;
}) {
	const { openCreate: openCreateOwnerDialog } = useOwnerFormContext();
	const { openCreate: openCreatePetDialog } = usePetFormContext();
	const { petOpenCreateRef } = useWalkInRegistrationContext();

	useEffect(() => {
		petOpenCreateRef.current = openCreatePetDialog;
		return () => {
			petOpenCreateRef.current = null;
		};
	}, [openCreatePetDialog, petOpenCreateRef]);

	const value = useMemo<WalkInDialogTriggersContextValue>(
		() => ({
			openCreateOwnerDialog,
			openCreatePetDialog,
		}),
		[openCreateOwnerDialog, openCreatePetDialog],
	);

	return (
		<WalkInDialogTriggersContext.Provider value={value}>
			{children}
			<OwnerFormDialog />
			<PetFormDialog />
		</WalkInDialogTriggersContext.Provider>
	);
}

export function useWalkInDialogTriggersContext() {
	const ctx = useContext(WalkInDialogTriggersContext);
	if (!ctx) {
		throw new Error(
			"useWalkInDialogTriggersContext must be used inside WalkInRegistrationDialogsHost",
		);
	}
	return ctx;
}
