import { useQuery } from "@tanstack/react-query";
import { getClinicProfileQuery } from "#/client/caches/core/queries/get-clinic-profile.query";

export function useAppClinicProfile() {
	const { data } = useQuery(getClinicProfileQuery());

	return {
		clinicName: data?.clinicName ?? "คลินิกสัตวแพทย์",
		licenseNumber: data?.licenseNumber ?? null,
		phoneNumber: data?.phoneNumber ?? null,
		subtitle: data?.licenseNumber
			? `คลินิกเดี่ยว · ${data.licenseNumber}`
			: "คลินิกสัตวแพทย์เดี่ยว",
	};
}
