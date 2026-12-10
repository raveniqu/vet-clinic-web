import { useCallback, useMemo } from "react";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments-old/contexts/appointments-workspace.context";
import { useQueueBoardContext } from "#/client/features/appointments-old/contexts/queue-board.context";
import type { AppointmentsTab } from "#/client/features/appointments-old/models/appointments.model";
import { INACTIVE_BOOKING_STATUSES } from "#/client/features/appointments-old/models/appointments.model";

export function useAppointmentsTabs() {
	const { activeTab, setActiveTab, appointments, selectedDate } =
		useAppointmentsWorkspaceContext();
	const { queueEntries } = useQueueBoardContext();

	const handleTabChange = useCallback(
		(nextValue: string) => {
			if (nextValue === "today" || nextValue === "calendar") {
				setActiveTab(nextValue as AppointmentsTab);
			}
		},
		[setActiveTab],
	);

	const counts = useMemo(() => {
		const todayActiveQueues = queueEntries.filter(
			(item) =>
				item.queueStatus !== "COMPLETED" && item.queueStatus !== "CANCELLED",
		).length;
		const selectedDateActive = appointments.filter(
			(item) =>
				item.appointmentDate === selectedDate &&
				!INACTIVE_BOOKING_STATUSES.has(item.bookingStatus),
		).length;
		return {
			todayActiveQueues,
			selectedDateActive,
		};
	}, [appointments, queueEntries, selectedDate]);

	return {
		activeTab,
		handleTabChange,
		counts,
	};
}
