import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from "react";
import { useAppointmentOverlayContext } from "#/client/features/appointments/contexts/appointment/appointment-overlay.context";
import {
	useAppointmentActions,
	useAppointmentsBoardData,
} from "#/client/features/appointments/hooks/appointment/use-appointments";
import type {
	WalkInIntakeLockReason,
	WalkInSelectedPetState,
} from "#/client/features/appointments/models/appointment/appointment-walk-in-form.model";
import type { AppointmentItemDto } from "#/shared/schemas/appointments/appointment-responses.schema";

interface WalkInCaseContextValue {
	selectedPet: WalkInSelectedPetState | null;
	selectPet: (pet: WalkInSelectedPetState | null) => void;
	clearSelectedPet: () => void;
	walkInSearchQuery: string;
	setWalkInSearchQuery: (query: string) => void;
	lockReason: WalkInIntakeLockReason;
	existingInServiceAppointment: AppointmentItemDto | null;
	pendingTodayAppointment: AppointmentItemDto | null;
	canSubmitIntake: boolean;
}

const WalkInCaseContext = createContext<WalkInCaseContextValue | null>(null);

export function WalkInCaseProvider({ children }: { children: ReactNode }) {
	const { walkInSheetOpen } = useAppointmentOverlayContext();
	const { todayIso, appointments } = useAppointmentsBoardData();
	const { isCreatingWalkIn } = useAppointmentActions();

	const [selectedPet, setSelectedPet] = useState<WalkInSelectedPetState | null>(
		null,
	);
	const [walkInSearchQuery, setWalkInSearchQuery] = useState("");

	useEffect(() => {
		if (walkInSheetOpen) return;
		setSelectedPet(null);
		setWalkInSearchQuery("");
	}, [walkInSheetOpen]);

	const selectPet = useCallback((pet: WalkInSelectedPetState | null) => {
		setSelectedPet(pet);
	}, []);

	const clearSelectedPet = useCallback(() => {
		setSelectedPet(null);
	}, []);

	const selectedPetId = selectedPet?.petSnapshot.petId ?? null;

	const existingInServiceAppointment = useMemo(() => {
		if (selectedPetId === null) return null;
		return (
			appointments.find(
				(apt) =>
					apt.petId === selectedPetId &&
					apt.appointmentDate === todayIso &&
					apt.bookingStatus === "IN_SERVICE",
			) ?? null
		);
	}, [appointments, selectedPetId, todayIso]);

	const pendingTodayAppointment = useMemo(() => {
		if (selectedPetId === null) return null;
		return (
			appointments.find(
				(apt) =>
					apt.petId === selectedPetId &&
					apt.appointmentDate === todayIso &&
					(apt.bookingStatus === "PENDING_CONFIRMATION" ||
						apt.bookingStatus === "CONFIRMED"),
			) ?? null
		);
	}, [appointments, selectedPetId, todayIso]);

	const lockReason = useMemo<WalkInIntakeLockReason>(() => {
		if (!selectedPet) return "NO_PET";
		if (selectedPet.petSnapshot.petStatus !== "ACTIVE") {
			return "UNAVAILABLE";
		}
		if (existingInServiceAppointment) return "IN_SERVICE";
		if (pendingTodayAppointment) return "HAS_APPOINTMENT";
		return null;
	}, [existingInServiceAppointment, pendingTodayAppointment, selectedPet]);

	const canSubmitIntake =
		selectedPet !== null && lockReason === null && !isCreatingWalkIn;

	const value = useMemo<WalkInCaseContextValue>(
		() => ({
			selectedPet,
			selectPet,
			clearSelectedPet,
			walkInSearchQuery,
			setWalkInSearchQuery,
			lockReason,
			existingInServiceAppointment,
			pendingTodayAppointment,
			canSubmitIntake,
		}),
		[
			canSubmitIntake,
			clearSelectedPet,
			existingInServiceAppointment,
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
