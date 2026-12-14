import { useCallback } from "react";
import { useAppointmentNewBookingContext } from "#/client/features/appointments/contexts/appointment/appointment-new-booking.context";
import { useAppointmentNewSheetContext } from "#/client/features/appointments/contexts/appointment/appointment-new-sheet.context";
import { useFormFieldError } from "#/client/shared/hooks/use-multi-step-form";

export function useAppointmentNewFieldReason() {
	const { open } = useAppointmentNewSheetContext();
	const { form, slotEvaluation, handleStepSelect, clearFieldError } =
		useAppointmentNewBookingContext();

	const scheduleErrorMsg = useFormFieldError(form, "startMinuteOfDay");

	const handleJumpToScheduleStep = useCallback(() => {
		handleStepSelect(1);
	}, [handleStepSelect]);

	const handleClearReasonError = useCallback(() => {
		clearFieldError("appointmentReason");
	}, [clearFieldError]);

	const scheduleConflictError =
		scheduleErrorMsg ??
		(!slotEvaluation.isAvailable
			? (slotEvaluation.hardConflicts[0]?.message ??
				"ระยะเวลาบริการใหม่ทำให้ช่วงเวลาที่เลือกชนกับตารางอื่น")
			: null);

	return {
		hasDraft: open,
		form,
		scheduleConflictError,
		handleJumpToScheduleStep,
		handleClearReasonError,
	};
}
