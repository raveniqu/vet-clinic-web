import { useCallback, useMemo } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments/contexts/appointments-workspace.context";
import { INACTIVE_BOOKING_STATUSES } from "#/client/features/appointments/models/appointments.model";
import { formatThaiLongDateHeading } from "#/client/features/appointments/models/appointments-calendar.helpers";

export function useAppointmentsHeader() {
	const { todayIso, appointments, followUps, vaccinePlans, resetMockData } =
		useAppointmentsWorkspaceContext();
	const { openCreateBooking, openExceptionsSheet, openRecallSheet } =
		useAppointmentsOverlaysContext();

	const summary = useMemo(() => {
		const todayActive = appointments.filter(
			(item) =>
				item.appointmentDate === todayIso &&
				!INACTIVE_BOOKING_STATUSES.has(item.bookingStatus),
		);
		const todayPendingConfirm = todayActive.filter(
			(item) => item.bookingStatus === "PENDING_CONFIRMATION",
		).length;
		const todayCheckedIn = todayActive.filter(
			(item) =>
				item.bookingStatus === "CHECKED_IN" ||
				item.bookingStatus === "IN_SERVICE",
		).length;

		const pendingFollowUpsCount = followUps.filter(
			(item) => item.status === "PENDING",
		).length;
		const urgentVaccinePlansCount = vaccinePlans.filter(
			(item) =>
				item.petStatus !== "DECEASED" &&
				(item.planStatus === "OVERDUE" || item.planStatus === "DUE"),
		).length;

		return {
			todayTotalCount: todayActive.length,
			todayPendingConfirm,
			todayCheckedIn,
			recallBadgeCount: pendingFollowUpsCount + urgentVaccinePlansCount,
		};
	}, [appointments, followUps, todayIso, vaccinePlans]);

	const todayDateLabel = useMemo(
		() => formatThaiLongDateHeading(todayIso),
		[todayIso],
	);

	const handleOpenRecall = useCallback(() => {
		openRecallSheet("FOLLOW_UPS");
	}, [openRecallSheet]);

	const handleOpenExceptions = useCallback(() => {
		openExceptionsSheet();
	}, [openExceptionsSheet]);

	const handleOpenCreateBooking = useCallback(() => {
		openCreateBooking();
	}, [openCreateBooking]);

	return {
		todayIso,
		todayDateLabel,
		...summary,
		handleOpenRecall,
		handleOpenExceptions,
		handleOpenCreateBooking,
		handleResetMockData: resetMockData,
	};
}
