import { ClinicServicesListItems } from "./clinic-services-list-items";
import { ClinicServicesSearchInput } from "./clinic-services-search-input";

export function ClinicServicesContent() {
	return (
		<div className="flex min-h-0 w-full flex-1 flex-col gap-4">
			<ClinicServicesSearchInput />
			<ClinicServicesListItems />
		</div>
	);
}
