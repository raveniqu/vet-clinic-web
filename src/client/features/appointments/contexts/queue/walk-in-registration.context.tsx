import type { MutableRefObject, ReactNode } from "react";
import { createContext, useCallback, useContext, useMemo, useRef } from "react";
import { mapPetCreatedPayloadToWalkInState } from "#/client/features/appointments/helpers/queue/queue-form-mapper.helper";
import { useWalkInClientDirectory } from "#/client/features/appointments/hooks/queue/use-queues";
import { OwnerFormProvider } from "#/client/features/owners/contexts/owner-form.context";
import type {
	PetCreatedPayload,
	PetCreateOpenOptions,
} from "#/client/features/pets/hooks/use-pet-form";
import {
	mapOwnerDetailsToSnapshot,
	mapOwnerDetailsToSummary,
} from "#/client/features/pets/models/pet-form.model";
import type {
	OwnerDetailsResponse,
	OwnerListItem,
} from "#/shared/schemas/owners/owner-responses.schema";
import type {
	PetDetailResponse,
	PetListItem,
} from "#/shared/schemas/pets/pet-responses.schema";
import { useQueueOverlayContext } from "./queue-overlay.context";
import { useWalkInCaseContext } from "./walk-in-case.context";
import { WalkInPetRegistrationBridge } from "./walk-in-pet-registration.context";

interface WalkInRegistrationContextValue {
	owners: readonly OwnerListItem[];
	pets: readonly PetListItem[];
	ownersById: ReadonlyMap<number, OwnerListItem>;
	petsById: ReadonlyMap<number, PetListItem>;
	isLoading: boolean;
	isError: boolean;
	fetchPetDetailOrNull: (petId: number) => Promise<PetDetailResponse | null>;
	refetchDirectory: () => Promise<void>;
	handlePetCreated: (payload: PetCreatedPayload) => Promise<void>;
	petOpenCreateRef: MutableRefObject<
		((options?: PetCreateOpenOptions) => void) | null
	>;
}

const WalkInRegistrationContext =
	createContext<WalkInRegistrationContextValue | null>(null);

export function WalkInRegistrationProvider({
	children,
}: {
	children: ReactNode;
}) {
	const { walkInSheetOpen } = useQueueOverlayContext();
	const { selectPet, walkInSearchQuery } = useWalkInCaseContext();
	const {
		owners,
		pets,
		ownersById,
		petsById,
		isLoading,
		isError,
		fetchPetDetailOrNull,
		refetchDirectory,
	} = useWalkInClientDirectory(walkInSheetOpen, walkInSearchQuery);

	const petOpenCreateRef = useRef<
		((options?: PetCreateOpenOptions) => void) | null
	>(null);

	const handleOwnerCreated = useCallback(
		(owner: OwnerDetailsResponse) => {
			void refetchDirectory();
			petOpenCreateRef.current?.({
				initialOwnerSummary: mapOwnerDetailsToSummary(owner),
				initialOwnerDetail: mapOwnerDetailsToSnapshot(owner),
				lockOwner: false,
			});
		},
		[refetchDirectory],
	);

	const handlePetCreated = useCallback(
		async (payload: PetCreatedPayload) => {
			await refetchDirectory();
			const detail = await fetchPetDetailOrNull(payload.petId);
			selectPet(mapPetCreatedPayloadToWalkInState(payload, detail));
		},
		[fetchPetDetailOrNull, refetchDirectory, selectPet],
	);

	const value = useMemo<WalkInRegistrationContextValue>(
		() => ({
			owners,
			pets,
			ownersById,
			petsById,
			isLoading,
			isError,
			fetchPetDetailOrNull,
			refetchDirectory,
			handlePetCreated,
			petOpenCreateRef,
		}),
		[
			fetchPetDetailOrNull,
			handlePetCreated,
			isError,
			isLoading,
			owners,
			ownersById,
			pets,
			petsById,
			refetchDirectory,
		],
	);

	return (
		<WalkInRegistrationContext.Provider value={value}>
			<OwnerFormProvider onCreated={handleOwnerCreated}>
				<WalkInPetRegistrationBridge>{children}</WalkInPetRegistrationBridge>
			</OwnerFormProvider>
		</WalkInRegistrationContext.Provider>
	);
}

export function useWalkInRegistrationContext() {
	const ctx = useContext(WalkInRegistrationContext);
	if (!ctx) {
		throw new Error(
			"useWalkInRegistrationContext must be used inside WalkInRegistrationProvider",
		);
	}
	return ctx;
}
