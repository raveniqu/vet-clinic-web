import { useCallback } from "react";
import { useAppointmentOverlayContext } from "#/client/features/appointments/contexts/appointment/appointment-overlay.context";
import { useSidebar } from "#/client/shared/shadcn/components/ui/sidebar";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function useAppointmentNewSplitButton() {
	const isMobile = useIsMobile();
	const { open: isSidebarOpen } = useSidebar();
	const { openCreateBooking, openWalkInSheet, openEmergencyModal } =
		useAppointmentOverlayContext();

	const handleOpenNewBooking = useCallback(() => {
		openCreateBooking();
	}, [openCreateBooking]);

	return {
		isMobile,
		isSidebarOpen,
		handleOpenNewBooking,
		handleOpenWalkIn: openWalkInSheet,
		handleOpenEmergency: openEmergencyModal,
	};
}
