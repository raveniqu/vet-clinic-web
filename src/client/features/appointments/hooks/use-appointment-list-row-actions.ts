import { useCallback, useMemo } from "react";
import { useAppointmentListRowContext } from "#/client/features/appointments/contexts/appointment-list-row.context";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments/contexts/appointments-workspace.context";
import { getAllowedAppointmentActions } from "#/client/features/appointments/models/appointment-transitions.helpers";

export function useAppointmentListRowActions() {
	const appointment = useAppointmentListRowContext();
	const { confirmBooking } = useAppointmentsWorkspaceContext();
	const {
		openDetailSheet,
		openEditBooking,
		openCheckInDialog,
		openNoShowDialog,
		openCancelDialog,
	} = useAppointmentsOverlaysContext();

	const permissions = useMemo(
		() => getAllowedAppointmentActions(appointment),
		[appointment],
	);

	const primaryActionLabel = useMemo(() => {
		if (permissions.canConfirmBooking) return "ยืนยันนัด";
		if (permissions.canCheckIn) return "เช็คอิน";
		return "รายละเอียด";
	}, [permissions.canCheckIn, permissions.canConfirmBooking]);

	const handlePrimaryAction = useCallback(() => {
		if (permissions.canConfirmBooking) {
			confirmBooking(appointment.appointmentId);
			return;
		}
		if (permissions.canCheckIn) {
			openCheckInDialog(appointment.appointmentId);
			return;
		}
		openDetailSheet(appointment.appointmentId);
	}, [
		appointment.appointmentId,
		confirmBooking,
		openCheckInDialog,
		openDetailSheet,
		permissions.canCheckIn,
		permissions.canConfirmBooking,
	]);

	const handleOpenDetail = useCallback(() => {
		openDetailSheet(appointment.appointmentId);
	}, [appointment.appointmentId, openDetailSheet]);

	const handleEditDetails = useCallback(() => {
		openEditBooking(appointment.appointmentId);
	}, [appointment.appointmentId, openEditBooking]);

	const handleOpenNoShow = useCallback(() => {
		openNoShowDialog(appointment.appointmentId);
	}, [appointment.appointmentId, openNoShowDialog]);

	const handleOpenCancel = useCallback(() => {
		openCancelDialog(appointment.appointmentId);
	}, [appointment.appointmentId, openCancelDialog]);

	return {
		appointment,
		permissions,
		primaryActionLabel,
		handlePrimaryAction,
		handleOpenDetail,
		handleEditDetails,
		handleOpenNoShow,
		handleOpenCancel,
	};
}
