import type { MutableRefObject, ReactNode } from "react";
import { createContext, useCallback, useContext, useMemo, useRef } from "react";
import { useAppointmentOverlayContext } from "#/client/features/appointments/contexts/appointment/appointment-overlay.context";
import { OwnerFormProvider } from "#/client/features/owners/contexts/owner-form.context";
import type {
	PetCreatedPayload,
	PetCreateOpenOptions,
} from "#/client/features/pets/hooks/use-pet-form";
import {
	mapOwnerDetailsToSnapshot,
	mapOwnerDetailsToSummary,
} from "#/client/features/pets/models/pet-form.model";
import { mapPetCreatedPayloadToPatientSnapshotState } from "#/client/shared/helpers/patient-snapshot-mapper.helper";
import { useClientDirectory } from "#/client/shared/hooks/use-client-directory";
import type {
	OwnerDetailsResponse,
	OwnerListItem,
} from "#/shared/schemas/owners/owner-responses.schema";
import type {
	PetDetailResponse,
	PetListItem,
} from "#/shared/schemas/pets/pet-responses.schema";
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
	const { walkInSheetOpen } = useAppointmentOverlayContext();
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
	} = useClientDirectory(walkInSheetOpen, walkInSearchQuery);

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
			selectPet(mapPetCreatedPayloadToPatientSnapshotState(payload, detail));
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
