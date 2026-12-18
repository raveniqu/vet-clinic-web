import { ProfileClinicForm } from "./components/profile-clinic-form";
import { ClinicProfileFormProvider } from "./contexts/clinic-profile-form.context";

export function ClinicProfileScreen() {
	return (
		<ClinicProfileFormProvider>
			<ProfileClinicForm />
		</ClinicProfileFormProvider>
	);
}
