import { useCallback } from "react";
import { useAppointmentScheduleExceptionContext } from "#/client/features/appointments/contexts/appointment/appointment-schedule-exception.context";
import { useAppointmentScheduleExceptionItemContext } from "#/client/features/appointments/contexts/appointment/appointment-schedule-exception-item.context";

export function useAppointmentScheduleExceptionCard() {
	const item = useAppointmentScheduleExceptionItemContext();
	const {
		isCancellingException,
		requestCancelException,
		jumpToCalendarDate,
		jumpToAppointmentDetail,
	} = useAppointmentScheduleExceptionContext();

	const handleRequestCancel = useCallback(() => {
		requestCancelException(item.raw);
	}, [item.raw, requestCancelException]);

	const handleJumpToDate = useCallback(() => {
		jumpToCalendarDate(item.raw.exceptionDate);
	}, [item.raw.exceptionDate, jumpToCalendarDate]);

	const handleOpenImpactedAppointment = useCallback(
		(appointmentId: number) => {
			jumpToAppointmentDetail(appointmentId);
		},
		[jumpToAppointmentDetail],
	);

	return {
		item,
		isCancellingException,
		handleRequestCancel,
		handleJumpToDate,
		handleOpenImpactedAppointment,
	};
}
