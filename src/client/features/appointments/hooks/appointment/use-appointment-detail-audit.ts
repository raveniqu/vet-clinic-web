import { useCallback, useMemo } from "react";
import { useAppointmentDetailContext } from "#/client/features/appointments/contexts/appointment/appointment-detail.context";
import { formatThaiDateTimeLabel } from "#/client/features/appointments/helpers/queue/queue-time.helper";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";

export function useAppointmentDetailAudit() {
	const {
		appointment,
		linkedFollowUp,
		linkedVaccinePlan,
		handleOpenAppointmentById,
		handleOpenQueueBoard,
	} = useAppointmentDetailContext();

	const auditView = useMemo(() => {
		if (!appointment) return null;

		return {
			rescheduledFromId: appointment.rescheduledFromAppointmentId,
			rescheduledFromNumber: appointment.rescheduledFromAppointmentNumber,
			rescheduledToId: appointment.rescheduledToAppointmentId,
			rescheduledToNumber: appointment.rescheduledToAppointmentNumber,
			linkedQueueEntryId: appointment.linkedQueueEntryId,
			linkedQueueNumber: appointment.linkedQueueNumber,
			followUp: linkedFollowUp
				? {
						followUpId: linkedFollowUp.followUpId,
						encounterNumber: linkedFollowUp.encounterNumber,
						recommendedDateLabel: formatThaiShortDate(
							linkedFollowUp.recommendedDate,
						),
						reason: linkedFollowUp.reason,
					}
				: null,
			vaccinePlan: linkedVaccinePlan
				? {
						vaccinationPlanId: linkedVaccinePlan.vaccinationPlanId,
						itemName: linkedVaccinePlan.itemName,
						doseSequence: linkedVaccinePlan.doseSequence,
						plannedDueDateLabel: formatThaiShortDate(
							linkedVaccinePlan.plannedDueDate,
						),
					}
				: null,
			createdAtLabel: formatThaiDateTimeLabel(appointment.createdAt),
			cancelledAtLabel: appointment.cancelledAt
				? formatThaiDateTimeLabel(appointment.cancelledAt)
				: null,
			cancelledByName: appointment.cancelledByName?.trim() || null,
			noShowMarkedAtLabel: appointment.noShowMarkedAt
				? formatThaiDateTimeLabel(appointment.noShowMarkedAt)
				: null,
			updatedAtLabel: formatThaiDateTimeLabel(appointment.updatedAt),
		};
	}, [appointment, linkedFollowUp, linkedVaccinePlan]);

	const openRescheduledFrom = useCallback(() => {
		if (!auditView?.rescheduledFromId) return;
		handleOpenAppointmentById(auditView.rescheduledFromId);
	}, [auditView?.rescheduledFromId, handleOpenAppointmentById]);

	const openRescheduledTo = useCallback(() => {
		if (!auditView?.rescheduledToId) return;
		handleOpenAppointmentById(auditView.rescheduledToId);
	}, [auditView?.rescheduledToId, handleOpenAppointmentById]);

	return {
		hasAppointment: auditView !== null,
		auditView,
		openRescheduledFrom,
		openRescheduledTo,
		handleOpenQueueBoard,
	};
}
