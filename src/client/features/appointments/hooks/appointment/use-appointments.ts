import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { useCancelAppointmentMutation } from "#/client/caches/appointments/mutates/cancel-appointment.mutate";
import { useCancelFollowUpMutation } from "#/client/caches/appointments/mutates/cancel-follow-up.mutate";
import { useCancelScheduleExceptionMutation } from "#/client/caches/appointments/mutates/cancel-schedule-exception.mutate";
import { useCreateAppointmentMutation } from "#/client/caches/appointments/mutates/create-appointment.mutate";
import { useCreateAppointmentReminderMutation } from "#/client/caches/appointments/mutates/create-appointment-reminder.mutate";
import { useCreateScheduleExceptionMutation } from "#/client/caches/appointments/mutates/create-schedule-exception.mutate";
import { useMarkNoShowMutation } from "#/client/caches/appointments/mutates/mark-no-show.mutate";
import { useRecordFollowUpContactMutation } from "#/client/caches/appointments/mutates/record-follow-up-contact.mutate";
import { useRecordVaccinePlanContactMutation } from "#/client/caches/appointments/mutates/record-vaccine-plan-contact.mutate";
import { useRescheduleAppointmentMutation } from "#/client/caches/appointments/mutates/reschedule-appointment.mutate";
import { useResetAppointmentsMockMutation } from "#/client/caches/appointments/mutates/reset-appointments-mock.mutate";
import { useSkipVaccinePlanMutation } from "#/client/caches/appointments/mutates/skip-vaccine-plan.mutate";
import { useUpdateAppointmentMutation } from "#/client/caches/appointments/mutates/update-appointment.mutate";
import { useUpdateConfirmationMutation } from "#/client/caches/appointments/mutates/update-confirmation.mutate";
import { getAppointmentsBoardQuery } from "#/client/caches/appointments/queries/get-appointments-board.query";
import { getClinicBusinessHoursQuery } from "#/client/caches/core/queries/get-clinic-business-hours.query";
import { getClinicClosuresQuery } from "#/client/caches/core/queries/get-clinic-closures.query";
import { useCheckInAppointmentMutation } from "#/client/caches/queues/mutates/check-in-appointment.mutate";
import { resolveCalendarBounds } from "#/client/features/appointments/helpers/appointment/appointment-calendar.helper";

export function useAppointmentsBoardData() {
	const boardQuery = useQuery(getAppointmentsBoardQuery());
	const businessHoursQuery = useQuery(getClinicBusinessHoursQuery());
	const closuresQuery = useQuery(getClinicClosuresQuery());

	const board = boardQuery.data;
	const businessHours = businessHoursQuery.data;
	const businessHoursStatus = businessHoursQuery.isError
		? ("error" as const)
		: businessHours !== undefined
			? ("ready" as const)
			: ("loading" as const);
	const closures = closuresQuery.data;

	const calendarBounds = useMemo(
		() =>
			resolveCalendarBounds({
				businessHours,
				appointments: board.appointments,
				scheduleExceptions: board.scheduleExceptions,
			}),
		[board.appointments, board.scheduleExceptions, businessHours],
	);

	return {
		todayIso: board.referenceTodayIso,
		appointments: board.appointments,
		scheduleExceptions: board.scheduleExceptions,
		reminders: board.reminders,
		followUps: board.followUps,
		vaccinePlans: board.vaccinePlans,
		businessHours,
		businessHoursStatus,
		calendarBounds,
		closures,
	};
}

export function useAppointmentActions() {
	const createAppointmentMutation = useCreateAppointmentMutation();
	const updateAppointmentMutation = useUpdateAppointmentMutation();
	const rescheduleAppointmentMutation = useRescheduleAppointmentMutation();
	const cancelAppointmentMutation = useCancelAppointmentMutation();
	const markNoShowMutation = useMarkNoShowMutation();
	const updateConfirmationMutation = useUpdateConfirmationMutation();
	const createAppointmentReminderMutation =
		useCreateAppointmentReminderMutation();
	const checkInAppointmentMutation = useCheckInAppointmentMutation();
	const createScheduleExceptionMutation = useCreateScheduleExceptionMutation();
	const cancelScheduleExceptionMutation = useCancelScheduleExceptionMutation();
	const recordFollowUpContactMutation = useRecordFollowUpContactMutation();
	const cancelFollowUpMutation = useCancelFollowUpMutation();
	const recordVaccinePlanContactMutation =
		useRecordVaccinePlanContactMutation();
	const skipVaccinePlanMutation = useSkipVaccinePlanMutation();
	const resetAppointmentsMockMutation = useResetAppointmentsMockMutation();

	return {
		createAppointment: createAppointmentMutation.mutateAsync,
		isCreatingAppointment: createAppointmentMutation.isPending,
		updateAppointment: updateAppointmentMutation.mutateAsync,
		isUpdatingAppointment: updateAppointmentMutation.isPending,
		rescheduleAppointment: rescheduleAppointmentMutation.mutateAsync,
		isReschedulingAppointment: rescheduleAppointmentMutation.isPending,
		cancelAppointment: cancelAppointmentMutation.mutateAsync,
		isCancellingAppointment: cancelAppointmentMutation.isPending,
		markNoShow: markNoShowMutation.mutateAsync,
		isMarkingNoShow: markNoShowMutation.isPending,
		updateConfirmation: updateConfirmationMutation.mutateAsync,
		isUpdatingConfirmation: updateConfirmationMutation.isPending,
		createAppointmentReminder: createAppointmentReminderMutation.mutateAsync,
		isCreatingAppointmentReminder: createAppointmentReminderMutation.isPending,
		checkInAppointment: checkInAppointmentMutation.mutateAsync,
		isCheckingInAppointment: checkInAppointmentMutation.isPending,
		createScheduleException: createScheduleExceptionMutation.mutateAsync,
		isCreatingScheduleException: createScheduleExceptionMutation.isPending,
		cancelScheduleException: cancelScheduleExceptionMutation.mutateAsync,
		isCancellingScheduleException: cancelScheduleExceptionMutation.isPending,
		recordFollowUpContact: recordFollowUpContactMutation.mutateAsync,
		isRecordingFollowUpContact: recordFollowUpContactMutation.isPending,
		cancelFollowUp: cancelFollowUpMutation.mutateAsync,
		isCancellingFollowUp: cancelFollowUpMutation.isPending,
		recordVaccinePlanContact: recordVaccinePlanContactMutation.mutateAsync,
		isRecordingVaccinePlanContact: recordVaccinePlanContactMutation.isPending,
		skipVaccinePlan: skipVaccinePlanMutation.mutateAsync,
		isSkippingVaccinePlan: skipVaccinePlanMutation.isPending,
		resetAppointmentsMock: resetAppointmentsMockMutation.mutateAsync,
		isResettingMock: resetAppointmentsMockMutation.isPending,
	};
}
