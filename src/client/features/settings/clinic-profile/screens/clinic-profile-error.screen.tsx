import type { ErrorComponentProps } from "@tanstack/react-router";
import { ClinicProfileErrorCard } from "../components/clinic-profile-error-card";
import { ClinicProfileErrorHeader } from "../components/clinic-profile-error-header";
import { ClinicProfileErrorProvider } from "../contexts/clinic-profile-error.context";

export function ClinicProfileErrorScreen({
	error,
	reset,
}: ErrorComponentProps) {
	return (
		<ClinicProfileErrorProvider error={error} reset={reset}>
			<div className="flex h-full flex-col gap-6">
				<ClinicProfileErrorHeader />
				<ClinicProfileErrorCard />
			</div>
		</ClinicProfileErrorProvider>
	);
}
