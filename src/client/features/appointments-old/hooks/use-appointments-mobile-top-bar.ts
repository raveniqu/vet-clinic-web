import { useCallback, useMemo } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments-old/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments-old/contexts/appointments-workspace.context";
import { useQueueBoardContext } from "#/client/features/appointments-old/contexts/queue-board.context";
import { INACTIVE_BOOKING_STATUSES } from "#/client/features/appointments-old/models/appointments.model";

export function useAppointmentsMobileTopBar() {
	const {
		activeTab,
		setActiveTab,
		selectedDate,
		mobileVetFilter,
		appointments,
		followUps,
		vaccinePlans,
		showInactiveAppointments,
		setShowInactiveAppointments,
		resetMockData,
	} = useAppointmentsWorkspaceContext();
	const { queueEntries } = useQueueBoardContext();
	const { openCreateBooking, openExceptionsSheet, openRecallSheet } =
		useAppointmentsOverlaysContext();

	const activeQueueCount = useMemo(
		() =>
			queueEntries.filter(
				(item) =>
					item.queueStatus !== "COMPLETED" && item.queueStatus !== "CANCELLED",
			).length,
		[queueEntries],
	);

	const selectedDateActiveCount = useMemo(
		() =>
			appointments.filter(
				(item) =>
					item.appointmentDate === selectedDate &&
					!INACTIVE_BOOKING_STATUSES.has(item.bookingStatus),
			).length,
		[appointments, selectedDate],
	);

	const recallBadgeCount = useMemo(() => {
		const pendingFollowUpsCount = followUps.filter(
			(item) => item.status === "PENDING",
		).length;
		const urgentVaccinePlansCount = vaccinePlans.filter(
			(item) =>
				item.petStatus !== "DECEASED" &&
				(item.planStatus === "OVERDUE" || item.planStatus === "DUE"),
		).length;
		return pendingFollowUpsCount + urgentVaccinePlansCount;
	}, [followUps, vaccinePlans]);

	const openTodayQueueView = useCallback(() => {
		setActiveTab("today");
	}, [setActiveTab]);

	const openCalendarView = useCallback(() => {
		setActiveTab("calendar");
	}, [setActiveTab]);

	const handleOpenCreateBooking = useCallback(() => {
		openCreateBooking({
			appointmentDate: selectedDate,
			...(typeof mobileVetFilter === "number"
				? { veterinarianId: mobileVetFilter }
				: {}),
		});
	}, [mobileVetFilter, openCreateBooking, selectedDate]);

	const handleOpenRecall = useCallback(() => {
		openRecallSheet("FOLLOW_UPS");
	}, [openRecallSheet]);

	const handleOpenExceptions = useCallback(() => {
		openExceptionsSheet({
			date: selectedDate,
			vetId: typeof mobileVetFilter === "number" ? mobileVetFilter : undefined,
		});
	}, [mobileVetFilter, openExceptionsSheet, selectedDate]);

	return {
		activeTab,
		activeQueueCount,
		selectedDateActiveCount,
		recallBadgeCount,
		openTodayQueueView,
		openCalendarView,
		handleOpenCreateBooking,
		handleOpenRecall,
		handleOpenExceptions,
		showInactiveAppointments,
		setShowInactiveAppointments,
		handleResetMockData: resetMockData,
	};
}
