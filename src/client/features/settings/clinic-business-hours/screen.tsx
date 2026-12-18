import { ClinicBusinessHoursTabs } from "./components/clinic-business-hours-tabs";
import { BusinessClosuresFormProvider } from "./contexts/business-closures-form.context";
import { ClinicBusinessHoursProvider } from "./contexts/clinic-business-hours.context";

export function ClinicBusinessHoursScreen() {
	return (
		<ClinicBusinessHoursProvider>
			<BusinessClosuresFormProvider>
				<ClinicBusinessHoursTabs />
			</BusinessClosuresFormProvider>
		</ClinicBusinessHoursProvider>
	);
}
