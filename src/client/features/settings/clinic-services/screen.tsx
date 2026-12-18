import { ClinicServicesContent } from "./components/clinic-services-content";
import { ClinicServicesDetailSheet } from "./components/clinic-services-detail-sheet";
import { ClinicServicesHeader } from "./components/clinic-services-header";
import { ClinicServicesBrowserProvider } from "./contexts/clinic-services-browser.context";
import { ClinicServicesCreateFormProvider } from "./contexts/clinic-services-create-form.context";

export function ClinicServicesScreen() {
	return (
		<ClinicServicesBrowserProvider>
			<ClinicServicesCreateFormProvider>
				<div className="flex min-h-0 w-full flex-1 flex-col items-start gap-4 p-1 md:h-[calc(100svh-8rem-2px)] md:max-h-[calc(100svh-8rem-2px)] md:flex-none md:overflow-hidden">
					<ClinicServicesHeader />
					<ClinicServicesContent />
				</div>
				<ClinicServicesDetailSheet />
			</ClinicServicesCreateFormProvider>
		</ClinicServicesBrowserProvider>
	);
}
