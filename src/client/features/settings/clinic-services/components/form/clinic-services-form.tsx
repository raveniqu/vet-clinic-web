import { useClinicServicesForm } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-form";
import { ClinicServicesFieldCatalog } from "./clinic-services-field-catalog";
import { ClinicServicesFieldCategory } from "./clinic-services-field-category";
import { ClinicServicesFieldPrice } from "./clinic-services-field-price";

export function ClinicServicesForm() {
	const { currentStep } = useClinicServicesForm();

	return (
		<div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain p-4 md:p-6">
			{currentStep === 1 && <ClinicServicesFieldCategory />}
			{currentStep === 2 && <ClinicServicesFieldCatalog />}
			{currentStep === 3 && <ClinicServicesFieldPrice />}
		</div>
	);
}
