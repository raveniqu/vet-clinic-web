import { AppStepIndicator } from "#/client/shared/components/app-step-indicator";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import { useClinicServicesStepIndicator } from "../hooks/use-clinic-services-step-indicator";

export function ClinicServicesStepIndicator() {
	const { steps, currentStep, isEdit, onGoToStep } =
		useClinicServicesStepIndicator();

	return (
		<div className="flex flex-col bg-background">
			<div className="px-4 py-3 md:px-6">
				<AppStepIndicator
					ariaLabel="ขั้นตอนการเพิ่มบริการใหม่"
					steps={steps}
					currentStep={currentStep}
					isEdit={isEdit}
					onGoToStep={onGoToStep}
				/>
			</div>
			<Separator />
		</div>
	);
}
