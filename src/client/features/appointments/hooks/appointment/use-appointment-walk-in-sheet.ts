import { useAppointmentOverlayContext } from "#/client/features/appointments/contexts/appointment/appointment-overlay.context";

export function useAppointmentWalkInSheet() {
	const { walkInSheetOpen, setWalkInSheetOpen, closeWalkInSheet } =
		useAppointmentOverlayContext();

	return {
		open: walkInSheetOpen,
		onOpenChange: setWalkInSheetOpen,
		closeWalkInSheet,
	};
}
