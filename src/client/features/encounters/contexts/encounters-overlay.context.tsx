import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
} from "react";
import { EmergencyRegistrationProvider } from "#/client/features/emergency-registrations/contexts/emergency-registration.context";
import type { EmergencyRegistrationResponse } from "#/shared/schemas/emergency-registrations/emergency-registration-responses.schema";
import type { EncounterListItemDto } from "#/shared/schemas/encounters/encounter-responses.schema";

interface EncountersOverlayContextValue {
	readonly receiveFromQueueOpen: boolean;
	readonly openReceiveFromQueue: () => void;
	readonly setReceiveFromQueueOpen: (open: boolean) => void;
	readonly directEmergencyOpen: boolean;
	readonly openDirectEmergency: () => void;
	readonly setDirectEmergencyOpen: (open: boolean) => void;
	readonly switchDirectEmergencyToQuickReg: () => void;
	readonly pendingRegisteredEmergency: EmergencyRegistrationResponse | null;
	readonly consumePendingRegisteredEmergency: () => void;
	readonly cancelTarget: EncounterListItemDto | null;
	readonly requestCancelEncounter: (encounter: EncounterListItemDto) => void;
	readonly closeCancelEncounter: () => void;
	readonly printDocsTarget: EncounterListItemDto | null;
	readonly openPrintDocuments: (encounter: EncounterListItemDto) => void;
	readonly closePrintDocuments: () => void;
}

const EncountersOverlayContext =
	createContext<EncountersOverlayContextValue | null>(null);

export interface EncountersOverlayProviderProps {
	readonly children: ReactNode;
}

export function EncountersOverlayProvider({
	children,
}: EncountersOverlayProviderProps) {
	const [receiveFromQueueOpen, setReceiveFromQueueOpen] = useState(false);
	const [directEmergencyOpen, setDirectEmergencyOpen] = useState(false);
	const [emergencyRegOpen, setEmergencyRegOpen] = useState(false);
	const [pendingRegisteredEmergency, setPendingRegisteredEmergency] =
		useState<EmergencyRegistrationResponse | null>(null);
	const [cancelTarget, setCancelTarget] = useState<EncounterListItemDto | null>(
		null,
	);
	const [printDocsTarget, setPrintDocsTarget] =
		useState<EncounterListItemDto | null>(null);

	const openReceiveFromQueue = useCallback(() => {
		setDirectEmergencyOpen(false);
		setReceiveFromQueueOpen(true);
	}, []);

	const openDirectEmergency = useCallback(() => {
		setReceiveFromQueueOpen(false);
		setDirectEmergencyOpen(true);
	}, []);

	const switchDirectEmergencyToQuickReg = useCallback(() => {
		setDirectEmergencyOpen(false);
		setEmergencyRegOpen(true);
	}, []);

	const handleEmergencyRegistered = useCallback(
		(registration: EmergencyRegistrationResponse) => {
			setPendingRegisteredEmergency(registration);
			setEmergencyRegOpen(false);
			setDirectEmergencyOpen(true);
		},
		[],
	);

	const consumePendingRegisteredEmergency = useCallback(() => {
		setPendingRegisteredEmergency(null);
	}, []);

	const requestCancelEncounter = useCallback(
		(encounter: EncounterListItemDto) => {
			setCancelTarget(encounter);
		},
		[],
	);

	const closeCancelEncounter = useCallback(() => {
		setCancelTarget(null);
	}, []);

	const openPrintDocuments = useCallback((encounter: EncounterListItemDto) => {
		setPrintDocsTarget(encounter);
	}, []);

	const closePrintDocuments = useCallback(() => {
		setPrintDocsTarget(null);
	}, []);

	const value = useMemo<EncountersOverlayContextValue>(
		() => ({
			receiveFromQueueOpen,
			openReceiveFromQueue,
			setReceiveFromQueueOpen,
			directEmergencyOpen,
			openDirectEmergency,
			setDirectEmergencyOpen,
			switchDirectEmergencyToQuickReg,
			pendingRegisteredEmergency,
			consumePendingRegisteredEmergency,
			cancelTarget,
			requestCancelEncounter,
			closeCancelEncounter,
			printDocsTarget,
			openPrintDocuments,
			closePrintDocuments,
		}),
		[
			cancelTarget,
			closeCancelEncounter,
			closePrintDocuments,
			consumePendingRegisteredEmergency,
			directEmergencyOpen,
			openDirectEmergency,
			openPrintDocuments,
			openReceiveFromQueue,
			pendingRegisteredEmergency,
			printDocsTarget,
			receiveFromQueueOpen,
			requestCancelEncounter,
			switchDirectEmergencyToQuickReg,
		],
	);

	return (
		<EncountersOverlayContext.Provider value={value}>
			<EmergencyRegistrationProvider
				mode="standalone"
				open={emergencyRegOpen}
				onOpenChange={setEmergencyRegOpen}
				onStandaloneSuccess={handleEmergencyRegistered}
			>
				{children}
			</EmergencyRegistrationProvider>
		</EncountersOverlayContext.Provider>
	);
}

export function useEncountersOverlayContext(): EncountersOverlayContextValue {
	const context = useContext(EncountersOverlayContext);
	if (!context) {
		throw new Error(
			"useEncountersOverlayContext must be used inside EncountersOverlayProvider",
		);
	}
	return context;
}
