import { useOwnerFormShell } from "#/client/features/owners/hooks/use-owner-form-shell";
import { AppStepFormActions } from "#/client/shared/components/app-step-form-actions";

export function OwnerFormActions() {
	const {
		currentStep,
		nextStep,
		prevStep,
		submitForm,
		isSubmitting,
		setIsOpen,
		isEdit,
	} = useOwnerFormShell();

	return (
		<AppStepFormActions
			keyPrefix="owner-form"
			currentStep={currentStep}
			totalSteps={2}
			isEdit={isEdit}
			isSubmitting={isSubmitting}
			onPrevStep={prevStep}
			onNextStep={nextStep}
			onCancel={() => setIsOpen(false)}
			onQuickSubmit={() => void submitForm()}
			createSubmitLabel="ลงทะเบียนเจ้าของสัตว์เลี้ยง"
		/>
	);
}
