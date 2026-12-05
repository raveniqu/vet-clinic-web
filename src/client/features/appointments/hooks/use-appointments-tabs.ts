import { useCallback, useMemo } from "react";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments/contexts/appointments-workspace.context";
import type { AppointmentsTab } from "#/client/features/appointments/models/appointments.model";
import { INACTIVE_BOOKING_STATUSES } from "#/client/features/appointments/models/appointments.model";

export function useAppointmentsTabs() {
	const { activeTab, setActiveTab, appointments, selectedDate } =
		useAppointmentsWorkspaceContext();

	const handleTabChange = useCallback(
		(nextValue: string) => {
			if (nextValue === "calendar" || nextValue === "list") {
				setActiveTab(nextValue as AppointmentsTab);
			}
		},
		[setActiveTab],
	);

	const counts = useMemo(() => {
		const selectedDateActive = appointments.filter(
			(item) =>
				item.appointmentDate === selectedDate &&
				!INACTIVE_BOOKING_STATUSES.has(item.bookingStatus),
		).length;
		const allActive = appointments.filter(
			(item) => !INACTIVE_BOOKING_STATUSES.has(item.bookingStatus),
		).length;
		return {
			selectedDateActive,
			allActive,
		};
	}, [appointments, selectedDate]);

	return {
		activeTab,
		handleTabChange,
		counts,
	};
}
