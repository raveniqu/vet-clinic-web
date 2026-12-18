import { ClinicServicesFieldCatalog } from "./clinic-services-field-catalog";
import { ClinicServicesFieldCategory } from "./clinic-services-field-category";
import { ClinicServicesFieldPrice } from "./clinic-services-field-price";

export function ClinicServicesForm() {
	return (
		<form className="flex flex-col gap-4 p-6">
			<ClinicServicesFieldCategory />
			<ClinicServicesFieldCatalog />
			<ClinicServicesFieldPrice />
		</form>
	);
}
