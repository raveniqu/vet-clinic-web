import { useEffect, useRef } from "react";
import { useWalkInContext } from "#/client/features/appointments-old/contexts/walk-in.context";
import { useWalkInStandardModalsContext } from "#/client/features/appointments-old/contexts/walk-in-standard-modals.context";
import { useOwnerFormContext } from "#/client/features/owners/contexts/owner-form.context";
import { usePetFormContext } from "#/client/features/pets/contexts/pet-form.context";

export function useWalkInSheetVisibility() {
	const { isClientModalOpen } = useWalkInContext();
	const { activeStandardDialog } = useWalkInStandardModalsContext();

	return {
		isOverlayBlockingSheet: activeStandardDialog !== null || isClientModalOpen,
	};
}

export function useWalkInStandardBridgeContainer() {
	const {
		ownerListItemsForPetDialog,
		registerStandardOwnerFromDialog,
		handleStandardOwnerCreated,
		handleStandardPetCreated,
		requestCreateOwnerFromPetDialog,
	} = useWalkInStandardModalsContext();

	return {
		ownerListItemsForPetDialog,
		registerStandardOwnerFromDialog,
		handleStandardOwnerCreated,
		handleStandardPetCreated,
		requestCreateOwnerFromPetDialog,
	};
}

export function useWalkInOwnerModalSync() {
	const { activeStandardDialog, cancelStandardClientDialog } =
		useWalkInStandardModalsContext();
	const { isOpen, openCreate } = useOwnerFormContext();
	const wasOpenedRef = useRef(false);

	useEffect(() => {
		if (activeStandardDialog === "OWNER") {
			if (!isOpen && !wasOpenedRef.current) {
				openCreate();
			} else if (isOpen) {
				wasOpenedRef.current = true;
			} else if (!isOpen && wasOpenedRef.current) {
				wasOpenedRef.current = false;
				cancelStandardClientDialog();
			}
		} else {
			wasOpenedRef.current = false;
		}
	}, [activeStandardDialog, cancelStandardClientDialog, isOpen, openCreate]);
}

export function useWalkInPetModalSync() {
	const {
		activeStandardDialog,
		targetOwnerPetPrefill,
		cancelStandardClientDialog,
	} = useWalkInStandardModalsContext();
	const { isOpen, openCreate } = usePetFormContext();
	const wasOpenedRef = useRef(false);

	useEffect(() => {
		if (activeStandardDialog === "PET") {
			if (!isOpen && !wasOpenedRef.current) {
				if (targetOwnerPetPrefill) {
					openCreate(targetOwnerPetPrefill);
				} else {
					openCreate();
				}
			} else if (isOpen) {
				wasOpenedRef.current = true;
			} else if (!isOpen && wasOpenedRef.current) {
				wasOpenedRef.current = false;
				cancelStandardClientDialog();
			}
		} else {
			wasOpenedRef.current = false;
		}
	}, [
		activeStandardDialog,
		cancelStandardClientDialog,
		isOpen,
		openCreate,
		targetOwnerPetPrefill,
	]);
}
