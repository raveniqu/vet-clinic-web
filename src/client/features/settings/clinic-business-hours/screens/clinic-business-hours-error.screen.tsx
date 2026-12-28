import type { ErrorComponentProps } from "@tanstack/react-router";
import { ClinicBusinessHoursErrorCard } from "../components/clinic-business-hours-error-card";
import { ClinicBusinessHoursErrorHeader } from "../components/clinic-business-hours-error-header";
import { ClinicBusinessHoursErrorProvider } from "../contexts/clinic-business-hours-error.context";

export function ClinicBusinessHoursErrorScreen({
	error,
	reset,
}: ErrorComponentProps) {
	return (
		<ClinicBusinessHoursErrorProvider error={error} reset={reset}>
			<div className="flex h-full flex-col gap-6">
				<ClinicBusinessHoursErrorHeader />
				<ClinicBusinessHoursErrorCard />
			</div>
		</ClinicBusinessHoursErrorProvider>
	);
}
