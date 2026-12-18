import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { UpdateClinicProfileInput } from "#/shared/schemas/core/core-inputs.schema";
import type { ClinicProfileDto } from "#/shared/schemas/core/core-responses.schema";
import { coreKeys } from "../keys";
import { updateCoreClinicProfile } from "../mocks/core.mock-store";

export function useUpdateClinicProfileMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: UpdateClinicProfileInput) =>
			updateCoreClinicProfile(input),
		meta: {
			successToast: "บันทึกข้อมูลโปรไฟล์คลินิกเรียบร้อยแล้ว",
		},
		onSuccess: async (updated) => {
			queryClient.setQueryData<ClinicProfileDto>(
				coreKeys.clinicProfile(),
				updated,
			);
			await queryClient.invalidateQueries({
				queryKey: coreKeys.clinicProfile(),
			});
		},
	});
}
