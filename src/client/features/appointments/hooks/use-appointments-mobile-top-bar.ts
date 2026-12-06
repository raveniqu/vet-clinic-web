import { useCallback, useMemo } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments/contexts/appointments-workspace.context";
import { INACTIVE_BOOKING_STATUSES } from "#/client/features/appointments/models/appointments.model";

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
	const { openCreateBooking, openExceptionsSheet, openRecallSheet } =
		useAppointmentsOverlaysContext();

	const allActiveCount = useMemo(
		() =>
			appointments.filter(
				(item) => !INACTIVE_BOOKING_STATUSES.has(item.bookingStatus),
			).length,
		[appointments],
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

	const openListView = useCallback(() => {
		setActiveTab("list");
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
		allActiveCount,
		recallBadgeCount,
		openListView,
		openCalendarView,
		handleOpenCreateBooking,
		handleOpenRecall,
		handleOpenExceptions,
		showInactiveAppointments,
		setShowInactiveAppointments,
		handleResetMockData: resetMockData,
	};
}
