import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CreateClinicClosureInput } from "#/shared/schemas/core/core-inputs.schema";
import type {
	ClinicClosureDto,
	ClinicScheduleConfigDto,
} from "#/shared/schemas/core/core-responses.schema";
import { coreKeys } from "../keys";
import { createCoreClinicClosure } from "../mocks/core.mock-store";

export function useCreateClinicClosureMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: CreateClinicClosureInput) =>
			createCoreClinicClosure(input),
		meta: {
			successToast: (data) => {
				const created = data as ClinicClosureDto;
				return `เพิ่มวันหยุด "${created.closureName}" เรียบร้อยแล้ว`;
			},
		},
		onSuccess: async (created) => {
			queryClient.setQueryData<ClinicScheduleConfigDto>(
				coreKeys.clinicScheduleConfig(),
				(prev) =>
					prev
						? {
								...prev,
								closures: [created, ...prev.closures],
							}
						: prev,
			);
			await queryClient.invalidateQueries({
				queryKey: coreKeys.clinicScheduleConfig(),
			});
		},
	});
}
