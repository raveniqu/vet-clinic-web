import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { SkipVaccinePlanInput } from "#/shared/schemas/appointments-old.schema";
import { skipVaccinePlanInStore } from "../mocks/appointments.mock-store";
import { applyAppointmentsSnapshot } from "./sync-workspace-cache";

export function useSkipVaccinePlanMutation() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (input: SkipVaccinePlanInput) => skipVaccinePlanInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as Awaited<
					ReturnType<typeof skipVaccinePlanInStore>
				>;
				return `ข้ามรอบแผน ${result.plan.itemName} สำหรับ ${result.plan.petName} แล้ว`;
			},
		},
		onSuccess: async (result) => {
			await applyAppointmentsSnapshot(queryClient, result.snapshot);
		},
	});
}
