import { ClinicServicesContent } from "./components/clinic-services-content";
import { ClinicServicesHeader } from "./components/clinic-services-header";

export function ClinicServicesScreen() {
	return (
		<div className="flex w-full flex-col items-start gap-4">
			<ClinicServicesHeader />
			<ClinicServicesContent />
		</div>
	);
}
