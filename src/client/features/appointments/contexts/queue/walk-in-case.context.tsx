import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from "react";
import {
	useQueueActions,
	useQueueBoardData,
} from "#/client/features/appointments/hooks/queue/use-queues";
import type {
	WalkInIntakeLockReason,
	WalkInSelectedPetState,
} from "#/client/features/appointments/models/queue/queue-board.model";
import type {
	QueueEntryDto,
	QueueTodayAppointmentDto,
} from "#/shared/schemas/queues/queue-responses.schema";
import { useQueueOverlayContext } from "./queue-overlay.context";

interface WalkInCaseContextValue {
	selectedPet: WalkInSelectedPetState | null;
	selectPet: (pet: WalkInSelectedPetState | null) => void;
	clearSelectedPet: () => void;
	walkInSearchQuery: string;
	setWalkInSearchQuery: (query: string) => void;
	emergencyModalOpen: boolean;
	setEmergencyModalOpen: (open: boolean) => void;
	lockReason: WalkInIntakeLockReason;
	existingActiveQueue: QueueEntryDto | null;
	pendingTodayAppointment: QueueTodayAppointmentDto | null;
	canSubmitIntake: boolean;
}

const WalkInCaseContext = createContext<WalkInCaseContextValue | null>(null);

export function WalkInCaseProvider({ children }: { children: ReactNode }) {
	const { walkInSheetOpen } = useQueueOverlayContext();
	const { activeQueueByPetId, pendingAppointmentByPetId } = useQueueBoardData();
	const { isCreatingWalkIn } = useQueueActions();

	const [selectedPet, setSelectedPet] = useState<WalkInSelectedPetState | null>(
		null,
	);
	const [walkInSearchQuery, setWalkInSearchQuery] = useState("");
	const [emergencyModalOpen, setEmergencyModalOpen] = useState(false);

	useEffect(() => {
		if (walkInSheetOpen) return;
		setSelectedPet(null);
		setWalkInSearchQuery("");
		setEmergencyModalOpen(false);
	}, [walkInSheetOpen]);

	const selectPet = useCallback((pet: WalkInSelectedPetState | null) => {
		setSelectedPet(pet);
	}, []);

	const clearSelectedPet = useCallback(() => {
		setSelectedPet(null);
	}, []);

	const selectedPetId = selectedPet?.petSnapshot.petId ?? null;

	const existingActiveQueue = useMemo(
		() =>
			selectedPetId !== null
				? (activeQueueByPetId.get(selectedPetId) ?? null)
				: null,
		[activeQueueByPetId, selectedPetId],
	);

	const pendingTodayAppointment = useMemo(
		() =>
			selectedPetId !== null
				? (pendingAppointmentByPetId.get(selectedPetId) ?? null)
				: null,
		[pendingAppointmentByPetId, selectedPetId],
	);

	const lockReason = useMemo<WalkInIntakeLockReason>(() => {
		if (!selectedPet) return "NO_PET";
		if (selectedPet.petSnapshot.petStatus !== "ACTIVE") {
			return "UNAVAILABLE";
		}
		if (existingActiveQueue) return "IN_QUEUE";
		if (pendingTodayAppointment) return "HAS_APPOINTMENT";
		return null;
	}, [existingActiveQueue, pendingTodayAppointment, selectedPet]);

	const canSubmitIntake =
		selectedPet !== null && lockReason === null && !isCreatingWalkIn;

	const value = useMemo<WalkInCaseContextValue>(
		() => ({
			selectedPet,
			selectPet,
			clearSelectedPet,
			walkInSearchQuery,
			setWalkInSearchQuery,
			emergencyModalOpen,
			setEmergencyModalOpen,
			lockReason,
			existingActiveQueue,
			pendingTodayAppointment,
			canSubmitIntake,
		}),
		[
			canSubmitIntake,
			clearSelectedPet,
			emergencyModalOpen,
			existingActiveQueue,
			lockReason,
			pendingTodayAppointment,
			selectPet,
			selectedPet,
			walkInSearchQuery,
		],
	);

	return (
		<WalkInCaseContext.Provider value={value}>
			{children}
		</WalkInCaseContext.Provider>
	);
}

export function useWalkInCaseContext() {
	const ctx = useContext(WalkInCaseContext);
	if (!ctx) {
		throw new Error(
			"useWalkInCaseContext must be used inside WalkInCaseProvider",
		);
	}
	return ctx;
}
