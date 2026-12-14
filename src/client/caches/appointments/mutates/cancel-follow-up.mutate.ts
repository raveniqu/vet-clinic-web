import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CancelFollowUpInput } from "#/shared/schemas/appointments-old.schema";
import { cancelFollowUpInStore } from "../mocks/appointments.mock-store";
import { applyAppointmentsSnapshot } from "./sync-workspace-cache";

export function useCancelFollowUpMutation() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (input: CancelFollowUpInput) => cancelFollowUpInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as Awaited<
					ReturnType<typeof cancelFollowUpInStore>
				>;
				return `ปิดรายการติดตาม ${result.followUp.petName} แล้ว`;
			},
		},
		onSuccess: async (result) => {
			await applyAppointmentsSnapshot(queryClient, result.snapshot);
		},
	});
}
