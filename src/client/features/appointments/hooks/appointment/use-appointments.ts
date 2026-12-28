import { useQuery } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import { useCancelAppointmentMutation } from "#/client/caches/appointments/mutates/cancel-appointment.mutate";
import { useCancelFollowUpMutation } from "#/client/caches/appointments/mutates/cancel-follow-up.mutate";
import { useCancelScheduleExceptionMutation } from "#/client/caches/appointments/mutates/cancel-schedule-exception.mutate";
import { useCreateAppointmentMutation } from "#/client/caches/appointments/mutates/create-appointment.mutate";
import { useCreateAppointmentReminderMutation } from "#/client/caches/appointments/mutates/create-appointment-reminder.mutate";
import { useCreateScheduleExceptionMutation } from "#/client/caches/appointments/mutates/create-schedule-exception.mutate";
import { useMarkNoShowMutation } from "#/client/caches/appointments/mutates/mark-no-show.mutate";
import { useReassignAppointmentVetMutation } from "#/client/caches/appointments/mutates/reassign-appointment-vet.mutate";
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
import { getEmployeeRosterQuery } from "#/client/caches/employees/queries/get-employee-roster.query";
import { useCheckInAppointmentMutation } from "#/client/caches/queues/mutates/check-in-appointment.mutate";
import { resolveCalendarBounds } from "#/client/features/appointments/helpers/appointment/appointment-calendar.helper";
import type { AppointmentVetSummaryDto } from "#/shared/schemas/appointments/appointment-responses.schema";
import type { EmployeeRecordDto } from "#/shared/schemas/employees/employee-responses.schema";

function mapEmployeeToVetSummary(
	employee: EmployeeRecordDto,
	licenseNumber: string | null,
): AppointmentVetSummaryDto {
	return {
		employeeId: employee.employeeId,
		fullName: employee.fullName,
		shortName: employee.shortName,
		role: employee.role === "CLINIC_OWNER" ? "CLINIC_OWNER" : "VETERINARIAN",
		licenseNumber,
		status: employee.status,
	};
}

export function useAppointmentsBoardData() {
	const boardQuery = useQuery(getAppointmentsBoardQuery());
	const rosterQuery = useQuery(getEmployeeRosterQuery());
	const businessHoursQuery = useQuery(getClinicBusinessHoursQuery());
	const closuresQuery = useQuery(getClinicClosuresQuery());

	const board = boardQuery.data;
	const roster = rosterQuery.data;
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

	const vets = useMemo<readonly AppointmentVetSummaryDto[]>(() => {
		const activeLicenseByEmployeeId = new Map<number, string>();
		for (const license of roster.vetLicenses) {
			if (license.licenseStatus === "ACTIVE") {
				activeLicenseByEmployeeId.set(
					license.employeeId,
					license.licenseNumber,
				);
			}
		}

		return roster.employees
			.filter(
				(emp) =>
					(emp.role === "VETERINARIAN" || emp.role === "CLINIC_OWNER") &&
					emp.deletedAt === null,
			)
			.map((emp) =>
				mapEmployeeToVetSummary(
					emp,
					activeLicenseByEmployeeId.get(emp.employeeId) ?? null,
				),
			);
	}, [roster.employees, roster.vetLicenses]);

	const vetsById = useMemo(() => {
		const map = new Map<number, AppointmentVetSummaryDto>();
		for (const vet of vets) {
			map.set(vet.employeeId, vet);
		}
		return map;
	}, [vets]);

	const getVetShortName = useCallback(
		(veterinarianId: number | null): string => {
			if (veterinarianId === null) return "ไม่ระบุหมอ";
			return vetsById.get(veterinarianId)?.shortName ?? "สัตวแพทย์";
		},
		[vetsById],
	);

	return {
		todayIso: board.referenceTodayIso,
		appointments: board.appointments,
		scheduleExceptions: board.scheduleExceptions,
		reminders: board.reminders,
		followUps: board.followUps,
		vaccinePlans: board.vaccinePlans,
		vets,
		vetsById,
		getVetShortName,
		workSchedules: roster.workSchedules,
		approvedLeaves: roster.staffLeaves,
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
	const reassignAppointmentVetMutation = useReassignAppointmentVetMutation();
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
		reassignAppointmentVet: reassignAppointmentVetMutation.mutateAsync,
		isReassigningAppointmentVet: reassignAppointmentVetMutation.isPending,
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
