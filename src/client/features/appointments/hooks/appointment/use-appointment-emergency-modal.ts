import { useCallback } from "react";
import { useAppointmentOverlayContext } from "#/client/features/appointments/contexts/appointment/appointment-overlay.context";
import { mapEmergencyRegistrationToAppointmentInput } from "#/client/features/appointments/helpers/appointment/appointment-walk-in-mapper.helper";
import type { EmergencyWalkInSubmitPayload } from "#/client/features/emergency-registrations/contexts/emergency-registration.context";
import { useAppointmentActions } from "./use-appointments";

export function useAppointmentEmergencyModal() {
	const {
		emergencyModalOpen,
		setEmergencyModalOpen,
		closeEmergencyModal,
		openWalkInSheet,
		openAppointmentDetail,
	} = useAppointmentOverlayContext();
	const { createEmergencyWalkInAppointment } = useAppointmentActions();

	const handleWalkInSubmit = useCallback(
		async (payload: EmergencyWalkInSubmitPayload) => {
			const result = await createEmergencyWalkInAppointment(
				mapEmergencyRegistrationToAppointmentInput(payload),
			);
			closeEmergencyModal();
			openAppointmentDetail(result.appointment.appointmentId);
		},
		[
			closeEmergencyModal,
			createEmergencyWalkInAppointment,
			openAppointmentDetail,
		],
	);

	const handleDuplicatePhoneJumpToWalkIn = useCallback(() => {
		closeEmergencyModal();
		openWalkInSheet();
	}, [closeEmergencyModal, openWalkInSheet]);

	return {
		open: emergencyModalOpen,
		handleOpenChange: setEmergencyModalOpen,
		handleWalkInSubmit,
		handleDuplicatePhoneJumpToWalkIn,
	};
}
