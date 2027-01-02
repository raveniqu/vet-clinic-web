import type { ReactNode } from "react";
import {
	createContext,
	lazy,
	Suspense,
	useContext,
	useEffect,
	useMemo,
} from "react";
import { useOwnerFormContext } from "#/client/features/owners/contexts/owner-form.context";
import { usePetFormContext } from "#/client/features/pets/contexts/pet-form.context";
import type { PetCreateOpenOptions } from "#/client/features/pets/hooks/use-pet-form";
import { useWalkInRegistrationContext } from "./walk-in-registration.context";

const LazyOwnerFormDialog = lazy(() =>
	import("#/client/features/owners/components/form/owner-form-dialog").then(
		(module) => ({ default: module.OwnerFormDialog }),
	),
);
const LazyPetFormDialog = lazy(() =>
	import("#/client/features/pets/components/form/pet-form-dialog").then(
		(module) => ({ default: module.PetFormDialog }),
	),
);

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
			<Suspense fallback={null}>
				<LazyOwnerFormDialog />
				<LazyPetFormDialog />
			</Suspense>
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
