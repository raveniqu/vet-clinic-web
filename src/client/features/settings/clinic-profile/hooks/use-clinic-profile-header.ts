import { formatThaiLongDate } from "#/client/shared/helpers/formatters";
import { useClinicProfileFormContext } from "../contexts/clinic-profile-form.context";

export function useClinicProfileHeader() {
	const { clinicProfile, isEditing } = useClinicProfileFormContext();

	return {
		isEditing,
		updatedAtIso: clinicProfile.updatedAt,
		updatedAtLabel: formatThaiLongDate(clinicProfile.updatedAt),
	};
}
