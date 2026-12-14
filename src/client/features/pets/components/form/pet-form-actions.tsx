import { usePetFormShell } from "#/client/features/pets/hooks/use-pet-form-shell";
import { AppStepFormActions } from "#/client/shared/components/app-step-form-actions";

export function PetFormActions() {
	const {
		currentStep,
		nextStep,
		prevStep,
		submitForm,
		isSubmitting,
		setIsOpen,
		isEdit,
	} = usePetFormShell();

	return (
		<AppStepFormActions
			keyPrefix="pet-form"
			currentStep={currentStep}
			totalSteps={2}
			isEdit={isEdit}
			isSubmitting={isSubmitting}
			onPrevStep={prevStep}
			onNextStep={nextStep}
			onCancel={() => setIsOpen(false)}
			onQuickSubmit={() => void submitForm()}
			createSubmitLabel="ลงทะเบียนสัตว์เลี้ยง"
		/>
	);
}
