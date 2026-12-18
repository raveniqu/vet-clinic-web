import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { UpdateClinicClosureStatusInput } from "#/shared/schemas/core/core-inputs.schema";
import type {
	ClinicClosureDto,
	ClinicScheduleConfigDto,
} from "#/shared/schemas/core/core-responses.schema";
import { coreKeys } from "../keys";
import { updateCoreClinicClosureStatus } from "../mocks/core.mock-store";

export function useUpdateClinicClosureStatusMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: UpdateClinicClosureStatusInput) =>
			updateCoreClinicClosureStatus(input),
		meta: {
			successToast: (data) => {
				const updated = data as ClinicClosureDto;
				return updated.status === "CANCELLED"
					? `ยกเลิกวันหยุด "${updated.closureName}" เรียบร้อยแล้ว`
					: `อัปเดตสถานะวันหยุด "${updated.closureName}" เรียบร้อยแล้ว`;
			},
		},
		onSuccess: async (updated) => {
			queryClient.setQueryData<ClinicScheduleConfigDto>(
				coreKeys.clinicScheduleConfig(),
				(prev) =>
					prev
						? {
								...prev,
								closures: prev.closures.map((item) =>
									item.closureId === updated.closureId ? updated : item,
								),
							}
						: prev,
			);
			await queryClient.invalidateQueries({
				queryKey: coreKeys.clinicScheduleConfig(),
			});
		},
	});
}
