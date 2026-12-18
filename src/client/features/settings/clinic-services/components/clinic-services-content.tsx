import { ClinicServicesListItems } from "./clinic-services-list-items";
import { ClinicServicesSearchInput } from "./clinic-services-search-input";

export function ClinicServicesContent() {
	return (
		<div className="flex w-full flex-col gap-4">
			<ClinicServicesSearchInput />
			<ClinicServicesListItems />
		</div>
	);
}
