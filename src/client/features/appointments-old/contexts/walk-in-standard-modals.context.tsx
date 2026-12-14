import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
} from "react";
import { useQueueBoardContext } from "#/client/features/appointments-old/contexts/queue-board.context";
import { useWalkInContext } from "#/client/features/appointments-old/contexts/walk-in.context";
import {
	mapOwnerWritePayloadToQueueDraft,
	mapPetCreatedPayloadToQueueDraft,
	mapQueueOwnerListToPetDialogItems,
	mapQueueOwnerToOwnerDetailsResponse,
	mapQueueOwnerToPetPrefill,
} from "#/client/features/appointments-old/models/walk-in-standard-bridge.helpers";
import type { PetCreatedPayload } from "#/client/features/pets/hooks/use-pet-form";
import type { OwnerWritePayload } from "#/shared/schemas/owners/owner-inputs.schema";
import type {
	OwnerDetailsResponse,
	OwnerListItem,
} from "#/shared/schemas/owners/owner-responses.schema";

export type WalkInStandardDialogKind = null | "OWNER" | "PET";

export interface WalkInStandardModalsContextValue {
	activeStandardDialog: WalkInStandardDialogKind;
	targetOwnerIdForPet: number | null;
	ownerListItemsForPetDialog: readonly OwnerListItem[];
	targetOwnerPetPrefill: ReturnType<typeof mapQueueOwnerToPetPrefill> | null;
	openStandardNewClient: () => void;
	openStandardAddPet: (ownerId: number) => void;
	openEmergencyFastTrack: () => void;
	requestCreateOwnerFromPetDialog: () => void;
	registerStandardOwnerFromDialog: (
		payload: OwnerWritePayload,
	) => Promise<OwnerDetailsResponse>;
	handleStandardOwnerCreated: (owner: OwnerDetailsResponse) => void;
	handleStandardPetCreated: (payload: PetCreatedPayload) => void;
	cancelStandardClientDialog: () => void;
}

const WalkInStandardModalsContext =
	createContext<WalkInStandardModalsContextValue | null>(null);

export function WalkInStandardModalsProvider({
	children,
}: {
	children: ReactNode;
}) {
	const {
		owners,
		simulatedNowIso,
		registerMockOwner,
		registerMockPetForOwner,
	} = useQueueBoardContext();
	const {
		selectExistingPet,
		setSearchQuery,
		openNewClientModal,
		setEmergencyFastTrack,
		visitReasonRef,
	} = useWalkInContext();

	const [activeStandardDialog, setActiveStandardDialog] =
		useState<WalkInStandardDialogKind>(null);
	const [targetOwnerIdForPet, setTargetOwnerIdForPet] = useState<number | null>(
		null,
	);

	const ownerListItemsForPetDialog = useMemo(
		() => mapQueueOwnerListToPetDialogItems(owners, simulatedNowIso),
		[owners, simulatedNowIso],
	);

	const targetOwnerPetPrefill = useMemo(() => {
		if (targetOwnerIdForPet === null) return null;
		const matched = owners.find((item) => item.ownerId === targetOwnerIdForPet);
		if (!matched) return null;
		return mapQueueOwnerToPetPrefill(matched, simulatedNowIso);
	}, [owners, simulatedNowIso, targetOwnerIdForPet]);

	const openStandardNewClient = useCallback(() => {
		setTargetOwnerIdForPet(null);
		setActiveStandardDialog("OWNER");
	}, []);

	const openStandardAddPet = useCallback((ownerId: number) => {
		setTargetOwnerIdForPet(ownerId);
		setActiveStandardDialog("PET");
	}, []);

	const openEmergencyFastTrack = useCallback(() => {
		setActiveStandardDialog(null);
		openNewClientModal();
		setEmergencyFastTrack(true);
	}, [openNewClientModal, setEmergencyFastTrack]);

	const requestCreateOwnerFromPetDialog = useCallback(() => {
		setTargetOwnerIdForPet(null);
		setActiveStandardDialog("OWNER");
	}, []);

	const registerStandardOwnerFromDialog = useCallback(
		async (payload: OwnerWritePayload): Promise<OwnerDetailsResponse> => {
			const created = await registerMockOwner(
				mapOwnerWritePayloadToQueueDraft(payload),
			);
			return mapQueueOwnerToOwnerDetailsResponse(
				created,
				simulatedNowIso,
				payload,
			);
		},
		[registerMockOwner, simulatedNowIso],
	);

	const handleStandardOwnerCreated = useCallback(
		(owner: OwnerDetailsResponse) => {
			setTargetOwnerIdForPet(owner.ownerId);
			setActiveStandardDialog("PET");
		},
		[],
	);

	const handleStandardPetCreated = useCallback(
		async (payload: PetCreatedPayload) => {
			const resolvedOwnerId =
				payload.values.ownerId ??
				payload.selectedOwnerSummary?.ownerId ??
				targetOwnerIdForPet;
			if (!resolvedOwnerId) {
				setActiveStandardDialog(null);
				return;
			}

			const created = await registerMockPetForOwner(
				resolvedOwnerId,
				mapPetCreatedPayloadToQueueDraft(payload),
			);
			if (created) {
				selectExistingPet(created.pet.petId);
				setSearchQuery("");
			}
			setActiveStandardDialog(null);
			setTargetOwnerIdForPet(null);
			setTimeout(() => {
				visitReasonRef.current?.focus();
			}, 60);
		},
		[
			registerMockPetForOwner,
			selectExistingPet,
			setSearchQuery,
			targetOwnerIdForPet,
			visitReasonRef,
		],
	);

	const cancelStandardClientDialog = useCallback(() => {
		setActiveStandardDialog(null);
		setTargetOwnerIdForPet(null);
	}, []);

	const value = useMemo<WalkInStandardModalsContextValue>(
		() => ({
			activeStandardDialog,
			targetOwnerIdForPet,
			ownerListItemsForPetDialog,
			targetOwnerPetPrefill,
			openStandardNewClient,
			openStandardAddPet,
			openEmergencyFastTrack,
			requestCreateOwnerFromPetDialog,
			registerStandardOwnerFromDialog,
			handleStandardOwnerCreated,
			handleStandardPetCreated,
			cancelStandardClientDialog,
		}),
		[
			activeStandardDialog,
			cancelStandardClientDialog,
			handleStandardOwnerCreated,
			handleStandardPetCreated,
			openEmergencyFastTrack,
			openStandardAddPet,
			openStandardNewClient,
			ownerListItemsForPetDialog,
			registerStandardOwnerFromDialog,
			requestCreateOwnerFromPetDialog,
			targetOwnerIdForPet,
			targetOwnerPetPrefill,
		],
	);

	return (
		<WalkInStandardModalsContext.Provider value={value}>
			{children}
		</WalkInStandardModalsContext.Provider>
	);
}

export function useWalkInStandardModalsContext(): WalkInStandardModalsContextValue {
	const context = useContext(WalkInStandardModalsContext);
	if (!context) {
		throw new Error(
			"useWalkInStandardModalsContext must be used inside <WalkInStandardModalsProvider>",
		);
	}
	return context;
}
