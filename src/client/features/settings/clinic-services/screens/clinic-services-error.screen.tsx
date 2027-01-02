import type { ErrorComponentProps } from "@tanstack/react-router";
import { ClinicServicesErrorCard } from "../components/errors/clinic-services-error-card";
import { ClinicServicesErrorHeader } from "../components/errors/clinic-services-error-header";
import { ClinicServicesErrorProvider } from "../contexts/clinic-services-error.context";

export function ClinicServicesErrorScreen({
	error,
	reset,
}: ErrorComponentProps) {
	return (
		<ClinicServicesErrorProvider error={error} reset={reset}>
			<div className="flex h-full flex-col gap-6">
				<ClinicServicesErrorHeader />
				<ClinicServicesErrorCard />
			</div>
		</ClinicServicesErrorProvider>
	);
}
