import { useAppointmentNewSheet } from "#/client/features/appointments/hooks/appointment/use-appointment-new-sheet";
import { AppStepFormActions } from "#/client/shared/components/app-step-form-actions";

export function AppointmentFormActions() {
	const {
		currentStep,
		isSubmitting,
		goToPrevStep,
		handleTryNextStep,
		handleCancelClick,
	} = useAppointmentNewSheet();

	return (
		<AppStepFormActions
			keyPrefix="appointment-form"
			currentStep={currentStep}
			totalSteps={3}
			isEdit={false}
			isSubmitting={isSubmitting}
			onPrevStep={goToPrevStep}
			onNextStep={handleTryNextStep}
			onCancel={handleCancelClick}
			createSubmitLabel="สร้างนัดหมาย"
		/>
	);
}
