import { ProfileClinicActions } from "../components/profile/profile-clinic-actions";
import { ProfileClinicAddress } from "../components/profile/profile-clinic-address";
import { ProfileClinicContact } from "../components/profile/profile-clinic-contact";
import { ProfileClinicHeader } from "../components/profile/profile-clinic-header";
import { ProfileClinicInfo } from "../components/profile/profile-clinic-info";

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
