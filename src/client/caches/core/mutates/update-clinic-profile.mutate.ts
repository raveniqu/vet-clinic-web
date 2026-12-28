import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateClinicProfileFn } from "#/server-functions/core/update-clinic-profile.fn";
import type { UpdateClinicProfileInput } from "#/shared/schemas/core/core-inputs.schema";
import { coreKeys } from "../keys";

export function useUpdateClinicProfileMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: UpdateClinicProfileInput) =>
			updateClinicProfileFn({ data: input }),
		meta: {
			successToast: "บันทึกข้อมูลโปรไฟล์คลินิกเรียบร้อยแล้ว",
		},
		onSuccess: async () => {
			await queryClient.invalidateQueries({
				queryKey: coreKeys.clinicProfile(),
			});
		},
	});
}
