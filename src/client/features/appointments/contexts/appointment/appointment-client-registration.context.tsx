import type { ReactNode } from "react";
import {
	createContext,
	lazy,
	Suspense,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useRef,
} from "react";
import { mapCreatedPetToAppointmentPatient } from "#/client/features/appointments/helpers/appointment/appointment-patient-mapper.helper";
import { useWalkInClientDirectory } from "#/client/features/appointments/hooks/queue/use-queues";
import type { AppointmentSelectedPatientState } from "#/client/features/appointments/models/appointment/appointment.model";
import {
	OwnerFormProvider,
	useOwnerFormContext,
} from "#/client/features/owners/contexts/owner-form.context";
import {
	PetFormProvider,
	usePetFormContext,
} from "#/client/features/pets/contexts/pet-form.context";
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

interface AppointmentClientRegistrationContextValue {
	owners: readonly OwnerListItem[];
	pets: readonly PetListItem[];
	ownersById: ReadonlyMap<number, OwnerListItem>;
	petsById: ReadonlyMap<number, PetListItem>;
	searchQuery: string;
	setSearchQuery: (query: string) => void;
	isLoading: boolean;
	isError: boolean;
	fetchPetDetailOrNull: (petId: number) => Promise<PetDetailResponse | null>;
	refetchDirectory: () => Promise<void>;
	openCreateOwnerDialog: () => void;
	openCreatePetDialog: (options?: PetCreateOpenOptions) => void;
	setOnPatientCreatedHandler: (
		handler: ((patient: AppointmentSelectedPatientState) => void) | null,
	) => void;
}

const AppointmentClientRegistrationContext =
	createContext<AppointmentClientRegistrationContextValue | null>(null);

function AppointmentClientRegistrationInner({
	directory,
	onPatientCreatedRef,
	petOpenCreateRef,
	children,
}: {
	directory: ReturnType<typeof useWalkInClientDirectory>;
	onPatientCreatedRef: React.MutableRefObject<
		((patient: AppointmentSelectedPatientState) => void) | null
	>;
	petOpenCreateRef: React.MutableRefObject<
		((options?: PetCreateOpenOptions) => void) | null
	>;
	children: ReactNode;
}) {
	const { openCreate: openCreateOwnerDialog } = useOwnerFormContext();
	const { openCreate: openCreatePetDialog } = usePetFormContext();

	useEffect(() => {
		petOpenCreateRef.current = openCreatePetDialog;
		return () => {
			petOpenCreateRef.current = null;
		};
	}, [openCreatePetDialog, petOpenCreateRef]);

	const setOnPatientCreatedHandler = useCallback(
		(handler: ((patient: AppointmentSelectedPatientState) => void) | null) => {
			onPatientCreatedRef.current = handler;
		},
		[onPatientCreatedRef],
	);

	const value = useMemo<AppointmentClientRegistrationContextValue>(
		() => ({
			owners: directory.owners,
			pets: directory.pets,
			ownersById: directory.ownersById,
			petsById: directory.petsById,
			searchQuery: directory.searchQuery,
			setSearchQuery: directory.setSearchQuery,
			isLoading: directory.isLoading,
			isError: directory.isError,
			fetchPetDetailOrNull: directory.fetchPetDetailOrNull,
			refetchDirectory: directory.refetchDirectory,
			openCreateOwnerDialog,
			openCreatePetDialog,
			setOnPatientCreatedHandler,
		}),
		[
			directory.fetchPetDetailOrNull,
			directory.isError,
			directory.isLoading,
			directory.owners,
			directory.ownersById,
			directory.pets,
			directory.petsById,
			directory.refetchDirectory,
			directory.searchQuery,
			directory.setSearchQuery,
			openCreateOwnerDialog,
			openCreatePetDialog,
			setOnPatientCreatedHandler,
		],
	);

	return (
		<AppointmentClientRegistrationContext.Provider value={value}>
			{children}
			<Suspense fallback={null}>
				<LazyOwnerFormDialog />
				<LazyPetFormDialog />
			</Suspense>
		</AppointmentClientRegistrationContext.Provider>
	);
}

function AppointmentPetFormBridge({
	directory,
	onPatientCreatedRef,
	petOpenCreateRef,
	children,
}: {
	directory: ReturnType<typeof useWalkInClientDirectory>;
	onPatientCreatedRef: React.MutableRefObject<
		((patient: AppointmentSelectedPatientState) => void) | null
	>;
	petOpenCreateRef: React.MutableRefObject<
		((options?: PetCreateOpenOptions) => void) | null
	>;
	children: ReactNode;
}) {
	const { openCreate: openOwnerCreate } = useOwnerFormContext();

	const handlePetCreated = useCallback(
		async (payload: PetCreatedPayload) => {
			await directory.refetchDirectory();
			const detail = await directory.fetchPetDetailOrNull(payload.petId);
			const matchedOwner =
				(payload.selectedOwnerSummary
					? directory.ownersById.get(payload.selectedOwnerSummary.ownerId)
					: undefined) ?? null;
			const patient = mapCreatedPetToAppointmentPatient(
				payload,
				detail,
				matchedOwner,
			);
			onPatientCreatedRef.current?.(patient);
		},
		[directory, onPatientCreatedRef],
	);

	return (
		<PetFormProvider
			availableOwners={[...directory.owners]}
			onPetCreated={handlePetCreated}
			onRequestCreateOwner={openOwnerCreate}
		>
			<AppointmentClientRegistrationInner
				directory={directory}
				onPatientCreatedRef={onPatientCreatedRef}
				petOpenCreateRef={petOpenCreateRef}
			>
				{children}
			</AppointmentClientRegistrationInner>
		</PetFormProvider>
	);
}

export function AppointmentClientRegistrationProvider({
	enabled,
	children,
}: {
	enabled: boolean;
	children: ReactNode;
}) {
	const directory = useWalkInClientDirectory(enabled);
	const petOpenCreateRef = useRef<
		((options?: PetCreateOpenOptions) => void) | null
	>(null);
	const onPatientCreatedRef = useRef<
		((patient: AppointmentSelectedPatientState) => void) | null
	>(null);

	const handleOwnerCreated = useCallback(
		(owner: OwnerDetailsResponse) => {
			void directory.refetchDirectory();
			petOpenCreateRef.current?.({
				initialOwnerSummary: mapOwnerDetailsToSummary(owner),
				initialOwnerDetail: mapOwnerDetailsToSnapshot(owner),
				lockOwner: false,
			});
		},
		[directory],
	);

	return (
		<OwnerFormProvider onCreated={handleOwnerCreated}>
			<AppointmentPetFormBridge
				directory={directory}
				onPatientCreatedRef={onPatientCreatedRef}
				petOpenCreateRef={petOpenCreateRef}
			>
				{children}
			</AppointmentPetFormBridge>
		</OwnerFormProvider>
	);
}

export function useAppointmentClientRegistrationContext() {
	const context = useContext(AppointmentClientRegistrationContext);
	if (!context) {
		throw new Error(
			"useAppointmentClientRegistrationContext must be used within AppointmentClientRegistrationProvider",
		);
	}
	return context;
}
