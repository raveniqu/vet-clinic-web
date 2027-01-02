import { useMemo } from "react";
import { useAppointmentOverlayContext } from "#/client/features/appointments/contexts/appointment/appointment-overlay.context";
import { useAppointmentsBoardData } from "./use-appointments";

export function useAppointmentTodayTrigger() {
	const { todayIso, appointments } = useAppointmentsBoardData();
	const { openTodaySheet } = useAppointmentOverlayContext();

	const pendingTodayCount = useMemo(
		() =>
			appointments.filter(
				(apt) =>
					apt.appointmentDate === todayIso &&
					(apt.bookingStatus === "PENDING_CONFIRMATION" ||
						apt.bookingStatus === "CONFIRMED"),
			).length,
		[appointments, todayIso],
	);

	return {
		pendingTodayCount,
		openTodaySheet,
	};
}
