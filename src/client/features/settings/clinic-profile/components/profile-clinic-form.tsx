import { useClinicProfileFormRoot } from "../hooks/use-clinic-profile-form-root";
import { ProfileClinicActions } from "./profile-clinic-actions";
import { ProfileClinicAddress } from "./profile-clinic-address";
import { ProfileClinicContact } from "./profile-clinic-contact";
import { ProfileClinicDiscardDialog } from "./profile-clinic-discard-dialog";
import { ProfileClinicHeader } from "./profile-clinic-header";
import { ProfileClinicInfo } from "./profile-clinic-info";
import { ProfileClinicTax } from "./profile-clinic-tax";

export function ProfileClinicForm() {
	const { handleSubmit } = useClinicProfileFormRoot();

	return (
		<form
			noValidate
			onSubmit={handleSubmit}
			className="flex h-full flex-col gap-6"
		>
			<ProfileClinicHeader />
			<ProfileClinicInfo />
			<ProfileClinicTax />
			<ProfileClinicContact />
			<ProfileClinicAddress />
			<ProfileClinicActions />
			<ProfileClinicDiscardDialog />
		</form>
	);
}
