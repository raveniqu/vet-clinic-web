import { ProfileClinicActions } from "./components/profile-clinic-actions";
import { ProfileClinicAddress } from "./components/profile-clinic-address";
import { ProfileClinicContact } from "./components/profile-clinic-contact";
import { ProfileClinicHeader } from "./components/profile-clinic-header";
import { ProfileClinicInfo } from "./components/profile-clinic-info";

export function ClinicProfileScreen() {
	return (
		<form className="flex h-full flex-col gap-4">
			<ProfileClinicHeader />
			<ProfileClinicInfo />
			<ProfileClinicContact />
			<ProfileClinicAddress />
			<ProfileClinicActions />
		</form>
	);
}
